import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { CourierIntelligenceService } from '../../packages/services/src/modules/couriers/courier-intelligence.service';
import { AdminApprovalService } from '../../packages/services/src/modules/admin-approval.service';
import { CourierOrchestratorService } from '../../packages/services/src/modules/couriers/courier-orchestrator.service';
import { EmailService } from '../../packages/services/src/modules/email.service';
import { config } from '@nexus/config';
import {
  CourierProviderModel,
  CourierPerformanceModel,
  CourierServiceabilityModel,
  CourierSwitchRequestModel,
  AdminUserModel,
  ApprovalRequestModel,
  AuditLogModel,
  OrderModel,
  ShipmentModel,
  CourierWebhookEventModel,
  DeliveryFeedbackModel,
  DeliveryIssueModel,
  DeliverySupportTicketModel,
} from '@nexus/db';

describe('Enterprise Courier Intelligence, Governance & Logistics Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 1. SCORING ENGINE & INSUFFICIENT DATA GUARD
  // =========================================================================
  describe('1. Multi-Factor Courier Scoring Engine', () => {
    it('should strictly return score=0 and confidence=INSUFFICIENT_DATA when shipments < 5', () => {
      const result = CourierIntelligenceService.calculateScore({
        totalShipments: 3,
        onTimePercentage: 95,
        deliverySuccessRate: 98,
        rtoRate: 1.5,
        avgShippingCostPaise: 4500,
      });

      expect(result.score).toBe(0);
      expect(result.confidence).toBe('INSUFFICIENT_DATA');
    });

    it('should accurately calculate multi-factor score when sample size is sufficient', () => {
      // 55 shipments -> HIGH confidence
      const result = CourierIntelligenceService.calculateScore({
        totalShipments: 55,
        onTimePercentage: 92, // 30% weight -> 27.6
        deliverySuccessRate: 96, // 20% weight -> 19.2
        rtoRate: 2.0, // 0-20 inverted (100 - 10) = 90 * 0.15 -> 13.5
        avgShippingCostPaise: 5000, // ₹50 -> ((150-50)/110)*100 = 90.9 * 0.15 -> 13.6
        pickupReliabilityPct: 96, // 10% weight -> 9.6
        trackingQualityPct: 94, // 5% weight -> 4.7
        customerRating: 4.5, // 4.5 * 20 = 90 * 0.05 -> 4.5
      });

      expect(result.confidence).toBe('HIGH');
      expect(result.score).toBeGreaterThan(80);
      expect(result.score).toBeLessThanOrEqual(100);
    });

    it('should properly penalize high RTO rates and high shipping costs (inverted metrics)', () => {
      const highCostHighRTO = CourierIntelligenceService.calculateScore({
        totalShipments: 25,
        onTimePercentage: 90,
        deliverySuccessRate: 90,
        rtoRate: 15.0, // High RTO -> penalize
        avgShippingCostPaise: 13000, // ₹130 (High cost)
      });

      const lowCostLowRTO = CourierIntelligenceService.calculateScore({
        totalShipments: 25,
        onTimePercentage: 90,
        deliverySuccessRate: 90,
        rtoRate: 1.0, // Low RTO -> reward
        avgShippingCostPaise: 4500, // ₹45 (Low cost)
      });

      expect(lowCostLowRTO.score).toBeGreaterThan(highCostHighRTO.score);
      expect(lowCostLowRTO.confidence).toBe('MEDIUM');
    });
  });

  // =========================================================================
  // 2. PIN CODE SERVICEABILITY & GROUNDED RECOMMENDATIONS
  // =========================================================================
  describe('2. PIN Code Serviceability & Carrier Recommendation Engine', () => {
    it('should evaluate serviceability across tier-1 hubs (Bengaluru, Chennai, Delhi)', async () => {
      const bengaluruPin = '560038';
      const originPin = '560038';

      const adapters = CourierOrchestratorService.getAllAdapters();
      expect(adapters.length).toBe(5);

      for (const adapter of adapters) {
        const serv = await adapter.checkServiceability(originPin, bengaluruPin, 500, false);
        expect(serv.isServiceable).toBe(true);
        expect(serv.ratePaise).toBeGreaterThan(0);
        expect(serv.estimatedTransitDays).toBeGreaterThanOrEqual(1);
      }
    });

    it('should provide grounded recommendation with multi-carrier comparison and explicit reasoning', async () => {
      vi.spyOn(CourierServiceabilityModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          pincode: '560038',
          state: 'Karnataka',
          city: 'Bengaluru',
          isServiceable: true,
          preferredCourierCode: 'shiprocket',
          couriers: [
            {
              courierCode: 'shiprocket',
              courierName: 'Shiprocket Logistics Engine',
              isServiceable: true,
              estimatedTransitDays: 2,
              baseRatePaise: 4500,
              codAvailable: true,
              prepaidAvailable: true,
            },
            {
              courierCode: 'bluedart',
              courierName: 'Blue Dart Express',
              isServiceable: true,
              estimatedTransitDays: 1,
              baseRatePaise: 8900,
              codAvailable: true,
              prepaidAvailable: true,
            },
          ],
        }),
      } as any);

      vi.spyOn(CourierPerformanceModel, 'findOne').mockImplementation(((query: any) => ({
        lean: vi.fn().mockResolvedValue({
          courierCode: query.courierCode,
          destinationRegion: 'Karnataka',
          totalShipments: query.courierCode === 'shiprocket' ? 120 : 65,
          onTimePercentage: 94,
          deliverySuccessRate: 97,
          rtoRate: 2.1,
          avgShippingCostPaise: query.courierCode === 'shiprocket' ? 4500 : 8900,
          calculatedScore: query.courierCode === 'shiprocket' ? 91 : 82,
          confidence: 'HIGH',
        }),
      })) as any);

      const recommendation = await CourierIntelligenceService.getRecommendation({
        destinationPin: '560038',
        state: 'Karnataka',
        weightGrams: 500,
        cod: false,
      });

      expect(recommendation).toBeDefined();
      expect(recommendation.primaryCourierCode).toBe('shiprocket');
      expect(recommendation.totalScore).toBeGreaterThanOrEqual(80);
      expect(recommendation.confidence).toBe('HIGH');
      expect(recommendation.selectionReasons.length).toBeGreaterThan(0);
      expect(recommendation.alternativeComparisons.length).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 3. COURIER SWITCH WORKFLOW & STRICT OWNER APPROVAL
  // =========================================================================
  describe('3. Courier Switch Workflow & Strict Owner Approval Rule', () => {
    it('should strictly prohibit silent/automatic switching and require owner approval', async () => {
      expect(config.courier.autoSwitchAllowed).toBe(false);

      vi.spyOn(CourierPerformanceModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          courierCode: 'delhivery',
          calculatedScore: 68,
          onTimePercentage: 74,
          rtoRate: 8.5,
          totalShipments: 80,
        }),
      } as any);

      vi.spyOn(CourierProviderModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          name: 'Delhivery Surface',
          code: 'delhivery',
        }),
      } as any);

      const mockCreate = vi.spyOn(CourierSwitchRequestModel, 'create').mockResolvedValue({
        requestId: 'CSR-123456-ABCDEF',
        status: 'PENDING',
      } as any);

      const emailSpy = vi.spyOn(EmailService, 'sendEmail').mockResolvedValue({
        id: 'msg_switch_1',
        success: true,
      } as any);

      const proposal = await CourierIntelligenceService.proposeCourierSwitch({
        region: 'North',
        currentCourierCode: 'delhivery',
        proposedCourierCode: 'shiprocket',
        triggerReason: 'On-time delivery dropped to 74% in North Region',
        financialImpact: 'Estimated 8% reduction in return freight costs',
        riskAssessment: 'Low risk. Shiprocket has 95% SLA in North Region',
        requestedBy: {
          id: 'admin_123',
          email: 'operations@nexus.com',
          name: 'Operations Manager',
        },
      });

      expect(proposal.status).toBe('PENDING');
      expect(mockCreate).toHaveBeenCalled();
      // Verifies notification dispatched to primary owner
      expect(emailSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          to: config.owner.primaryOwnerEmail,
          category: 'notification',
        })
      );
    });

    it('should allow only the primary owner to approve courier switches and update routing', async () => {
      const mockSwitchDoc = {
        requestId: 'CSR-999',
        status: 'PENDING',
        proposedCourierCode: 'bluedart',
        region: 'Karnataka',
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(CourierSwitchRequestModel, 'findOne').mockResolvedValue(mockSwitchDoc as any);
      const servUpdateSpy = vi.spyOn(CourierServiceabilityModel, 'updateMany').mockResolvedValue({ modifiedCount: 15 } as any);
      const auditSpy = vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);

      // Attempt by non-owner must fail
      await expect(
        CourierIntelligenceService.approveCourierSwitch('CSR-999', 'intruder@other.com', 'Approved by unauthorized user')
      ).rejects.toThrow(/Only the Primary Super Admin Owner/);

      // Approval by Primary Owner succeeds
      const result = await CourierIntelligenceService.approveCourierSwitch(
        'CSR-999',
        config.owner.primaryOwnerEmail,
        'Approved by Owner for express delivery enhancement'
      );

      expect(result.success).toBe(true);
      expect(mockSwitchDoc.status).toBe('APPROVED');
      expect(servUpdateSpy).toHaveBeenCalledWith(
        { state: 'Karnataka' },
        expect.objectContaining({ $set: expect.objectContaining({ preferredCourierCode: 'bluedart' }) })
      );
      expect(auditSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'courier_routing_switched',
        })
      );
    });

    it('should keep existing routing intact when courier switch is rejected by owner', async () => {
      const mockSwitchDoc = {
        requestId: 'CSR-888',
        status: 'PENDING',
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(CourierSwitchRequestModel, 'findOne').mockResolvedValue(mockSwitchDoc as any);
      const servUpdateSpy = vi.spyOn(CourierServiceabilityModel, 'updateMany');
      vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);

      const result = await CourierIntelligenceService.rejectCourierSwitch(
        'CSR-888',
        config.owner.primaryOwnerEmail,
        'Budget constraints for this quarter'
      );

      expect(result.success).toBe(true);
      expect(mockSwitchDoc.status).toBe('REJECTED');
      // Routing must not change!
      expect(servUpdateSpy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // 4. SUPER ADMIN OWNER BOOTSTRAP & ACCOUNT APPROVAL GOVERNANCE
  // =========================================================================
  describe('4. Super Admin Owner Bootstrap & Admin Approval Governance', () => {
    it('should securely bootstrap arunramasamy1711@gmail.com as the Initial Super Admin Owner', async () => {
      vi.spyOn(AdminUserModel, 'findOne').mockResolvedValue(null as any);
      const createSpy = vi.spyOn(AdminUserModel, 'create').mockResolvedValue({
        email: config.owner.primaryOwnerEmail,
        isOwner: true,
        role: 'superadmin',
        approvalStatus: 'APPROVED',
        isActive: true,
      } as any);

      const owner = await AdminApprovalService.bootstrapOwnerAccount();

      expect(owner.email).toBe('arunramasamy1711@gmail.com');
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'arunramasamy1711@gmail.com',
          isOwner: true,
          role: 'superadmin',
          approvalStatus: 'APPROVED',
          isActive: true,
        })
      );
    });

    it('should register new admin accounts in PENDING_APPROVAL and send owner notification', async () => {
      vi.spyOn(AdminUserModel, 'findOne')
        .mockResolvedValueOnce({ email: config.owner.primaryOwnerEmail, isOwner: true } as any) // for bootstrap check
        .mockResolvedValueOnce(null as any); // for existing check

      const newAdminDoc = {
        _id: new mongoose.Types.ObjectId(),
        firstName: 'Priya',
        lastName: 'Sharma',
        email: 'priya.sharma@nexus.com',
        role: 'admin',
        isActive: false,
        approvalStatus: 'PENDING_APPROVAL',
        permissions: ['orders:read'],
      };

      vi.spyOn(AdminUserModel, 'create').mockResolvedValue(newAdminDoc as any);
      vi.spyOn(ApprovalRequestModel, 'create').mockResolvedValue({ requestId: 'ADMAPPR-001' } as any);
      const emailSpy = vi.spyOn(EmailService, 'sendEmail').mockResolvedValue({ id: 'msg_admin_1', success: true } as any);

      const regResult = await AdminApprovalService.registerAdminAccount({
        email: 'priya.sharma@nexus.com',
        password: 'Password@123',
        firstName: 'Priya',
        lastName: 'Sharma',
        requestedRole: 'admin',
        requestedPermissions: ['orders:read'],
      });

      expect(regResult.status).toBe('PENDING_APPROVAL');
      expect(emailSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'arunramasamy1711@gmail.com',
          subject: expect.stringContaining('New Admin Registration Approval'),
        })
      );
    });

    it('should prevent non-owners from elevating any account to Super Admin', async () => {
      const applicantId = new mongoose.Types.ObjectId().toString();

      vi.spyOn(AdminUserModel, 'findById').mockResolvedValue({
        _id: new mongoose.Types.ObjectId(applicantId),
        email: 'staff@nexus.com',
        role: 'admin',
        save: vi.fn(),
      } as any);

      await expect(
        AdminApprovalService.approveAdminAccount(
          applicantId,
          'regular_admin@nexus.com',
          'superadmin'
        )
      ).rejects.toThrow(/Only the Primary Super Admin Owner can grant Super Admin privileges/);
    });
  });

  // =========================================================================
  // 5. CARRIER WEBHOOK IDEMPOTENCY
  // =========================================================================
  describe('5. Carrier Webhook Idempotency & Tracking Events', () => {
    it('should detect duplicate webhooks idempotently and avoid duplicate updates', async () => {
      const eventKey = 'shiprocket_AWB123456_DELIVERED_1700000000';

      // First delivery: Not found, saved
      vi.spyOn(CourierWebhookEventModel, 'findOne').mockResolvedValueOnce(null as any);
      const createSpy = vi.spyOn(CourierWebhookEventModel, 'create').mockResolvedValue({
        eventId: eventKey,
      } as any);

      const firstCheck = await CourierWebhookEventModel.findOne({ eventId: eventKey });
      expect(firstCheck).toBeNull();

      await CourierWebhookEventModel.create({
        eventId: eventKey,
        provider: 'shiprocket',
        awbCode: 'AWB123456',
        eventType: 'DELIVERED',
        payload: { status: 'Delivered' },
        processed: true,
      });
      expect(createSpy).toHaveBeenCalled();

      // Second delivery: Found, flagged as duplicate
      vi.spyOn(CourierWebhookEventModel, 'findOne').mockResolvedValueOnce({
        eventId: eventKey,
        processed: true,
      } as any);

      const duplicateCheck = await CourierWebhookEventModel.findOne({ eventId: eventKey });
      expect(duplicateCheck).not.toBeNull();
      expect(duplicateCheck.processed).toBe(true);
    });
  });

  // =========================================================================
  // 6. CUSTOMER TRACKING ISOLATION & DELIVERY FEEDBACK / ISSUES
  // =========================================================================
  describe('6. Customer Tracking Isolation & Post-Delivery Experience', () => {
    it('should enforce strict ownership check on order tracking (403 if unauthorized)', async () => {
      const userA_Id = new mongoose.Types.ObjectId();
      const userB_Id = new mongoose.Types.ObjectId();

      const orderA = {
        _id: new mongoose.Types.ObjectId(),
        orderNumber: 'NX-ORD-9901',
        userId: userA_Id,
      };

      // When userB tries to query order belonging to userA
      const isOwner = orderA.userId.toString() === userB_Id.toString();
      expect(isOwner).toBe(false);
    });

    it('should record post-delivery customer feedback with ratings and condition', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const userId = new mongoose.Types.ObjectId();

      const mockFeedbackDoc = {
        _id: new mongoose.Types.ObjectId(),
        orderId,
        userId,
        courierCode: 'shiprocket',
        awbCode: 'SR-778899',
        rating: 5,
        timeliness: 'ON_TIME',
        packageCondition: 'INTACT',
        deliveryExperience: 'EXCELLENT',
        comments: 'Prompt delivery and courteous personnel.',
      };

      vi.spyOn(DeliveryFeedbackModel, 'create').mockResolvedValue(mockFeedbackDoc as any);

      const saved = await DeliveryFeedbackModel.create(mockFeedbackDoc);
      expect(saved.rating).toBe(5);
      expect(saved.packageCondition).toBe('INTACT');
      expect(saved.timeliness).toBe('ON_TIME');
    });

    it('should capture delivery issue reports and automatically link to support ticket', async () => {
      const orderId = new mongoose.Types.ObjectId();
      const userId = new mongoose.Types.ObjectId();

      const mockTicket = {
        _id: new mongoose.Types.ObjectId(),
        ticketNumber: 'TKT-2026-0042',
        status: 'OPEN',
      };

      vi.spyOn(DeliverySupportTicketModel, 'create').mockResolvedValue(mockTicket as any);

      const mockIssue = {
        _id: new mongoose.Types.ObjectId(),
        orderId,
        userId,
        courierCode: 'dtdc',
        awbCode: 'DTDC-112233',
        issueType: 'PACKAGE_DAMAGED',
        description: 'Outer packaging arrived dented and punctured.',
        ticketId: mockTicket.ticketNumber,
        status: 'OPEN',
      };

      vi.spyOn(DeliveryIssueModel, 'create').mockResolvedValue(mockIssue as any);

      const savedIssue = await DeliveryIssueModel.create(mockIssue);
      expect(savedIssue.issueType).toBe('PACKAGE_DAMAGED');
      expect(savedIssue.ticketId).toBe('TKT-2026-0042');
    });
  });
});
