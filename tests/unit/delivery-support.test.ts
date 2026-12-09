import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { DeliverySupportService } from '../../packages/services/src/modules/couriers/delivery-support.service';
import { EmailService } from '../../packages/services/src/modules/email.service';
import { config } from '@nexus/config';
import {
  ShipmentModel,
  CourierProviderModel,
  DeliverySupportTicketModel,
  AuditLogModel,
} from '@nexus/db';

describe('Phase 18: Delivery Contact Details & Courier Support Center Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockShipmentId = new mongoose.Types.ObjectId();
  const mockAwb = 'AWB-DEL-987654321';
  const ownerEmail = config.owner.primaryOwnerEmail;

  const mockShipmentData = {
    _id: mockShipmentId,
    shipmentId: 'SHP-2026-9901',
    orderNumber: 'ORD-2026-5544',
    awbCode: mockAwb,
    courierCode: 'delhivery',
    courierName: 'Delhivery Surface Express',
    serviceType: 'EXPRESS_AIR',
    status: 'IN_TRANSIT',
    originPin: '110001',
    destinationPin: '560038',
    customerInfo: {
      name: 'Priya Sharma',
      phoneMasked: '+91 98765 43210',
      emailMasked: 'priya.sharma@example.com',
      address: 'No. 42, 100ft Road, Indiranagar, Bengaluru, KA - 560038',
      preferredLanguage: 'English',
      deliveryInstructions: 'Leave with security guard if not available',
    },
    deliveryAgent: {
      name: 'Ramesh Kumar',
      phoneMasked: '+91 98111 22334',
      assignmentStatus: 'ASSIGNED',
      assignedAt: new Date(),
      deliveryAttemptCount: 1,
      lastVerifiedAt: new Date(),
    },
    currentConfirmedHub: {
      hubName: 'Bengaluru East Regional Hub',
      address: 'Plot 12, Whitefield Industrial Area',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560066',
      contactNumber: '080-45678900',
      operatingHours: '08:00 AM - 08:00 PM IST',
    },
  };

  const mockProviderData = {
    _id: new mongoose.Types.ObjectId(),
    name: 'Delhivery Express',
    code: 'delhivery',
    isActive: true,
    supportPhone: '1800-103-6354',
    supportEmail: 'customer.support@delhivery.com',
    supportPortalUrl: 'https://www.delhivery.com/support',
    escalationUrl: 'https://www.delhivery.com/escalations',
    apiDocsUrl: 'https://delhivery.com/docs',
    supportAvailability: '24/7 National Operations Helpdesk',
    isContactVerified: true,
    lastContactVerifiedAt: new Date(),
    contactVerifiedBy: ownerEmail,
  };

  // =========================================================================
  // 1. SHIPMENT CONTACT DETAILS & PERMISSION MASKING
  // =========================================================================
  describe('1. Shipment Contact Information & Data Protection', () => {
    it('should return unmasked customer contact details for Super Admin / Owner', async () => {
      vi.spyOn(ShipmentModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockShipmentData),
      } as any);

      vi.spyOn(CourierProviderModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockProviderData),
      } as any);

      const superAdminUser = {
        id: 'admin_owner_01',
        email: ownerEmail,
        role: 'superadmin',
        permissions: ['all'],
      };

      const result = await DeliverySupportService.getShipmentContactDetails(mockAwb, superAdminUser);

      expect(result).toBeDefined();
      expect(result.shipment.awbCode).toBe(mockAwb);
      expect(result.courierSupport.companyName).toBe('Delhivery Express');
      expect(result.courierSupport.supportPhone).toBe('1800-103-6354');

      // Unmasked for Super Admin Owner
      expect(result.customerContact.phone).toBe('+91 98765 43210');
      expect(result.customerContact.email).toBe('priya.sharma@example.com');
      expect(result.customerContact.isMasked).toBe(false);

      // Verified delivery agent details
      expect(result.deliveryAgent.isAvailable).toBe(true);
      expect(result.deliveryAgent.name).toBe('Ramesh Kumar');

      // Verified regional hub details
      expect(result.regionalHub.isConfirmed).toBe(true);
      expect(result.regionalHub.hubName).toBe('Bengaluru East Regional Hub');

      // Direct actions links
      expect(result.directActions.canCallCourier).toBe(true);
      expect(result.directActions.courierTelLink).toBe('tel:18001036354');
      expect(result.directActions.canEmailCourier).toBe(true);
      expect(result.directActions.courierMailtoLink).toContain('mailto:customer.support@delhivery.com');
      expect(result.directActions.copyAwbText).toBe(mockAwb);
    });

    it('should strictly mask sensitive customer details for unauthorized / restricted roles', async () => {
      vi.spyOn(ShipmentModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockShipmentData),
      } as any);

      vi.spyOn(CourierProviderModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockProviderData),
      } as any);

      const viewerAdmin = {
        id: 'admin_viewer_02',
        email: 'staff@nexus.com',
        role: 'catalog_manager',
        permissions: ['products:read'],
      };

      const result = await DeliverySupportService.getShipmentContactDetails(mockAwb, viewerAdmin);

      // Must be masked for restricted roles
      expect(result.customerContact.phone).toContain('****');
      expect(result.customerContact.email).toContain('***');
      expect(result.customerContact.isMasked).toBe(true);
    });

    it('should never invent delivery agent information when not supplied by carrier', async () => {
      const shipmentWithoutAgent = {
        ...mockShipmentData,
        deliveryAgent: undefined,
      };

      vi.spyOn(ShipmentModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(shipmentWithoutAgent),
      } as any);

      vi.spyOn(CourierProviderModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockProviderData),
      } as any);

      const adminUser = {
        id: 'admin_logistics_01',
        email: 'logistics@nexus.com',
        role: 'logistics_manager',
      };

      const result = await DeliverySupportService.getShipmentContactDetails(mockAwb, adminUser);

      expect(result.deliveryAgent.isAvailable).toBe(false);
      expect(result.deliveryAgent.name).toBeUndefined();
      expect(result.deliveryAgent.message).toMatch(/not yet been dispatched/i);
    });
  });

  // =========================================================================
  // 2. SUPPORT TICKET CREATION & OWNER ESCALATION NOTIFICATION
  // =========================================================================
  describe('2. Delivery Support Ticket Workflow & Owner Notification', () => {
    it('should create a support ticket and notify the Primary Owner for CRITICAL priority issues', async () => {
      vi.spyOn(ShipmentModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockShipmentData),
      } as any);

      const mockCreatedTicket = {
        _id: new mongoose.Types.ObjectId(),
        ticketId: 'DST-2026-9988A1B2',
        AWB: mockAwb,
        status: 'OPEN',
        priority: 'CRITICAL',
        issueType: 'PACKAGE_DAMAGED',
        escalatedToOwner: true,
      };

      vi.spyOn(DeliverySupportTicketModel, 'create').mockResolvedValue(mockCreatedTicket as any);
      vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);

      const emailSpy = vi.spyOn(EmailService, 'sendEmail').mockResolvedValue({
        id: 'msg_crit_123',
        success: true,
      } as any);

      const adminUser = {
        id: new mongoose.Types.ObjectId().toString(),
        email: 'ops@nexus.com',
        name: 'Operations Officer',
      };

      const ticket = await DeliverySupportService.createDeliverySupportTicket(
        {
          AWB: mockAwb,
          issueType: 'PACKAGE_DAMAGED',
          priority: 'CRITICAL',
          description: 'Package arrived torn with contents partially exposed at hub inspection.',
          contactMethod: 'PORTAL',
        },
        adminUser
      );

      expect(ticket).toBeDefined();
      expect(ticket.priority).toBe('CRITICAL');
      expect(ticket.escalatedToOwner).toBe(true);

      // Verify email was dispatched directly to the primary owner
      expect(emailSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          to: ownerEmail,
          category: 'notification',
          subject: expect.stringContaining('[CRITICAL LOGISTICS ESCALATION]'),
        })
      );
    });

    it('should create LOW/MEDIUM tickets without triggering emergency owner alert', async () => {
      vi.spyOn(ShipmentModel, 'findOne').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockShipmentData),
      } as any);

      const mockNormalTicket = {
        _id: new mongoose.Types.ObjectId(),
        ticketId: 'DST-2026-1122C3D4',
        AWB: mockAwb,
        status: 'OPEN',
        priority: 'LOW',
        issueType: 'ADDRESS_QUERY',
        escalatedToOwner: false,
      };

      vi.spyOn(DeliverySupportTicketModel, 'create').mockResolvedValue(mockNormalTicket as any);
      vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);
      const emailSpy = vi.spyOn(EmailService, 'sendEmail');

      const adminUser = {
        id: new mongoose.Types.ObjectId().toString(),
        email: 'support@nexus.com',
        name: 'Support Agent',
      };

      const ticket = await DeliverySupportService.createDeliverySupportTicket(
        {
          AWB: mockAwb,
          issueType: 'ADDRESS_QUERY',
          priority: 'LOW',
          description: 'Customer requested landmark clarification for Indiranagar.',
          contactMethod: 'PHONE',
        },
        adminUser
      );

      expect(ticket.priority).toBe('LOW');
      expect(emailSpy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // 3. CONTACT ATTEMPT AUDIT & TICKET ESCALATION
  // =========================================================================
  describe('3. Contact Attempt Audit & Owner Escalation', () => {
    it('should record contact attempts and transition ticket status to WAITING_FOR_COURIER', async () => {
      const mockTicket = {
        _id: new mongoose.Types.ObjectId(),
        ticketId: 'DST-2026-9900',
        status: 'OPEN',
        contactAttempts: [] as any[],
        internalNotes: [] as any[],
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(DeliverySupportTicketModel, 'findOne').mockResolvedValue(mockTicket as any);
      vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);

      const adminUser = {
        id: 'admin_ops_01',
        email: 'ops@nexus.com',
        name: 'Ops Lead',
      };

      const updated = await DeliverySupportService.recordContactAttempt(
        'DST-2026-9900',
        {
          contactMethod: 'PHONE',
          recipientType: 'COURIER',
          contactTarget: '1800-103-6354',
          notes: 'Spoke with carrier dispatch representative Pooja. Case reference #DLV-44332.',
          providerReference: 'DLV-44332',
        },
        adminUser
      );

      expect(updated.status).toBe('WAITING_FOR_COURIER');
      expect(mockTicket.contactAttempts.length).toBe(1);
      expect(mockTicket.contactAttempts[0].contactTarget).toBe('1800-103-6354');
      expect(mockTicket.save).toHaveBeenCalled();
    });

    it('should escalate ticket to CRITICAL, mark escalatedToOwner and notify owner', async () => {
      const mockTicket = {
        _id: new mongoose.Types.ObjectId(),
        ticketId: 'DST-2026-7788',
        AWB: mockAwb,
        issueType: 'RTO_DISPUTE',
        status: 'WAITING_FOR_COURIER',
        priority: 'MEDIUM',
        escalatedToOwner: false,
        internalNotes: [] as any[],
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(DeliverySupportTicketModel, 'findOne').mockResolvedValue(mockTicket as any);
      vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);

      const emailSpy = vi.spyOn(EmailService, 'sendEmail').mockResolvedValue({
        id: 'msg_esc_99',
        success: true,
      } as any);

      const adminUser = {
        id: 'admin_logistics_01',
        email: 'lead@nexus.com',
        name: 'Logistics Supervisor',
      };

      await DeliverySupportService.escalateSupportTicket(
        'DST-2026-7788',
        'Carrier falsely marked fake delivery attempt without calling customer.',
        adminUser
      );

      expect(mockTicket.status).toBe('ESCALATED');
      expect(mockTicket.priority).toBe('CRITICAL');
      expect(mockTicket.escalatedToOwner).toBe(true);
      expect(mockTicket.save).toHaveBeenCalled();

      expect(emailSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          to: ownerEmail,
          category: 'notification',
          subject: expect.stringContaining('[CRITICAL ESCALATION]'),
        })
      );
    });
  });

  // =========================================================================
  // 4. COURIER DIRECTORY GOVERNANCE
  // =========================================================================
  describe('4. Courier Provider Directory & Role Authorization', () => {
    it('should reject unauthorized admins from modifying Courier Directory contacts', async () => {
      const unauthorizedAdmin = {
        id: 'admin_staff',
        email: 'staff@nexus.com',
        role: 'content_editor',
      };

      await expect(
        DeliverySupportService.updateCourierProviderContacts(
          mockProviderData._id.toString(),
          { supportPhone: '1800-999-0000' },
          unauthorizedAdmin
        )
      ).rejects.toThrow(/Only Super Admin and the Primary Owner/);
    });

    it('should allow Super Admin / Owner to update contacts and set verified status', async () => {
      const mockProviderDoc = {
        ...mockProviderData,
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(CourierProviderModel, 'findById').mockResolvedValue(mockProviderDoc as any);
      vi.spyOn(AuditLogModel, 'create').mockResolvedValue({} as any);

      const ownerAdmin = {
        id: 'owner_user_01',
        email: ownerEmail,
        role: 'superadmin',
      };

      const updated = await DeliverySupportService.updateCourierProviderContacts(
        mockProviderData._id.toString(),
        {
          supportPhone: '1800-222-3344',
          supportEmail: 'escalations@delhivery.com',
          isContactVerified: true,
        },
        ownerAdmin
      );

      expect(updated.supportPhone).toBe('1800-222-3344');
      expect(updated.supportEmail).toBe('escalations@delhivery.com');
      expect(updated.isContactVerified).toBe(true);
      expect(mockProviderDoc.save).toHaveBeenCalled();
    });
  });
});
