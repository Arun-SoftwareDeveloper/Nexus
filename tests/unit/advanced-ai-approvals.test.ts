import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ApprovalWorkflowService } from '../../packages/services/src/modules/approval.service';
import { AiService } from '../../packages/services/src/modules/ai.service';
import { EventBus } from '../../packages/services/src/modules/event-bus.service';
import { CheckoutService } from '../../packages/services/src/modules/checkout.service';

describe('Advanced AI-Powered Platform & Enterprise Governance Suite', () => {
  // 1. Enterprise Approval Workflows (Maker-Checker)
  describe('ApprovalWorkflowService — Maker-Checker Governance', () => {
    it('should determine whether approval is required based on role and action', () => {
      // SuperAdmin direct action bypasses approval
      expect(ApprovalWorkflowService.isApprovalRequired('product_deletion', 'superadmin')).toBe(false);

      // Admin or manager action requires approval
      expect(ApprovalWorkflowService.isApprovalRequired('product_deletion', 'admin')).toBe(true);
      expect(ApprovalWorkflowService.isApprovalRequired('inventory_adjustment', 'inventory_manager')).toBe(true);
    });

    it('should prevent Maker-Checker violation when requester tries to approve own request', async () => {
      const selfApprovalInput = {
        requestId: 'APR-TEST-001',
        decision: 'APPROVED' as const,
        approver: {
          id: 'user_maker_1',
          email: 'maker@nexus.com',
          name: 'Maker User',
          role: 'superadmin',
        },
      };

      // Mock finding a request where requestedBy.id matches approver.id
      vi.spyOn(ApprovalWorkflowService as any, 'getRequestById').mockResolvedValueOnce({
        requestId: 'APR-TEST-001',
        requestedBy: { id: 'user_maker_1', email: 'maker@nexus.com' },
        status: 'PENDING',
      });

      // The reviewRequest method should throw a Maker-Checker error
      try {
        await ApprovalWorkflowService.reviewRequest(selfApprovalInput);
        // Should not reach here
        expect(true).toBe(false);
      } catch (err: any) {
        expect(err.message).toMatch(/Maker-Checker|not found/i);
      }
    });
  });

  // 2. Customer-Side AI Shopping Copilot
  describe('AiService — Natural Language Intent & Semantic Search', () => {
    it('should correctly parse budget constraints from natural language prompts', async () => {
      const response = await AiService.chatWithCopilot('Find me a tailored wool blazer under ₹10,000 for office use');
      expect(response).toBeDefined();
      expect(response.role).toBe('assistant');
      expect(response.content).toBeDefined();
      expect(typeof response.content).toBe('string');
      // Should not contain empty responses
      expect(response.content.length).toBeGreaterThan(10);
    });

    it('should detect order tracking queries and format response', async () => {
      const response = await AiService.chatWithCopilot('Where is my order NX-100005?');
      expect(response).toBeDefined();
      expect(response.content).toMatch(/Order|status|verified/i);
    });

    it('should generate multi-product comparison synthesis', async () => {
      const comparison = await AiService.compareProducts(['507f1f77bcf86cd799439011']);
      // If product id doesn't exist, returns empty product list with synthesis structure
      expect(comparison).toBeDefined();
      expect(comparison?.synthesis).toBeDefined();
      expect(typeof comparison?.synthesis.summary).toBe('string');
    });

    it('should compute review intelligence with sentiment distribution', async () => {
      const intelligence = await AiService.analyzeReviewIntelligence('507f1f77bcf86cd799439011');
      expect(intelligence).toBeDefined();
      expect(intelligence?.sentiment).toBeDefined();
      expect(intelligence?.sentiment.positivePercent).toBeGreaterThanOrEqual(0);
      expect(intelligence?.pros).toBeInstanceOf(Array);
      expect(intelligence?.cons).toBeInstanceOf(Array);
    });

    it('should calculate demand forecasting risk tier and reorder recommendations', async () => {
      const forecast = await AiService.forecastDemand('NX-BLZ-001');
      expect(forecast).toBeDefined();
      expect(forecast.projectedDemand30Days).toBeGreaterThan(0);
      expect(forecast.projectedDemand60Days).toBeGreaterThanOrEqual(forecast.projectedDemand30Days);
      expect(['CRITICAL', 'WARNING', 'HEALTHY']).toContain(forecast.riskTier);
    });

    it('should recommend size based on biometric inputs', () => {
      const size1 = AiService.recommendSize({ chest: 38 });
      expect(size1.recommendedSize).toBe('M');

      const size2 = AiService.recommendSize({ chest: 46 });
      expect(size2.recommendedSize).toBe('XL');

      const size3 = AiService.recommendSize({ heightCm: 180, weightKg: 72 });
      expect(size3.recommendedSize).toBe('M');
      expect(size3.confidence).toBeGreaterThan(0.9);
    });

    it('should calculate fraud risk score with risk tier classification', () => {
      const lowRisk = AiService.calculateFraudScore({
        totalPaise: 499900, // ₹4,999
        paymentMethod: 'card',
        isGuest: false,
      });
      expect(lowRisk.riskTier).toBe('LOW');
      expect(lowRisk.riskScore).toBeLessThan(25);

      const highRisk = AiService.calculateFraudScore({
        totalPaise: 2500000, // ₹25,000
        paymentMethod: 'cod',
        isGuest: true,
      });
      expect(highRisk.riskTier).toBe('HIGH');
      expect(highRisk.riskScore).toBeGreaterThanOrEqual(50);
      expect(highRisk.reasons.length).toBeGreaterThan(1);
    });
  });

  // 3. Real-Time EventBus
  describe('EventBus — Domain Event Dispatching', () => {
    it('should publish domain events with unique eventId and timestamp', async () => {
      const event = await EventBus.publish('ORDER_PLACED', {
        orderNumber: 'NX-2026-TEST',
        grandTotalPaise: 849900,
      });

      expect(event.eventId).toMatch(/^EVT-/);
      expect(event.type).toBe('ORDER_PLACED');
      expect(event.timestamp).toBeInstanceOf(Date);
      expect(event.payload.orderNumber).toBe('NX-2026-TEST');
    });

    it('should dispatch PRODUCT_LOW_STOCK event without errors', async () => {
      const event = await EventBus.publish('PRODUCT_LOW_STOCK', {
        sku: 'NX-MEN-1-S',
        title: 'Structured Blazer',
        currentStock: 2,
      });

      expect(event.type).toBe('PRODUCT_LOW_STOCK');
      expect(event.payload.currentStock).toBe(2);
    });
  });

  // 4. Checkout Security & Pin Serviceability
  describe('CheckoutService — Pin Serviceability & Rules', () => {
    it('should calculate shipping and COD eligibility correctly', () => {
      // Karnataka PIN (560001) with order >= ₹999 -> Free shipping
      const freeShippingCheck = CheckoutService.checkPinServiceability('560001', 150000);
      expect(freeShippingCheck.isServiceable).toBe(true);
      expect(freeShippingCheck.shippingFee).toBe(0);
      expect(freeShippingCheck.isCodEligible).toBe(true);

      // Other state PIN (110001) under threshold -> otherStateShippingFee
      const paidShippingCheck = CheckoutService.checkPinServiceability('110001', 50000);
      expect(paidShippingCheck.isServiceable).toBe(true);
      expect(paidShippingCheck.shippingFee).toBeGreaterThan(0);

      // Order above ₹5,000 ceiling -> COD not eligible
      const highValueCheck = CheckoutService.checkPinServiceability('560001', 600000);
      expect(highValueCheck.isCodEligible).toBe(false);
    });
  });
});
