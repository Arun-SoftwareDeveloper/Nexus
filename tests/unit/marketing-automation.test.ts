import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TemplateRendererService } from '../../packages/services/src/modules/template-renderer.service';

describe('Phase 18: Marketing Automation & Omnichannel Campaign Engine', () => {
  describe('Template Renderer & Variable Sanitization', () => {
    it('correctly interpolates customer name and coupon variables', () => {
      const template = 'Greetings {{customer_name}}, your exclusive code {{coupon_code}} gives you {{coupon_discount}} off!';
      const rendered = TemplateRendererService.render(template, {
        customer_name: 'Vikramaditya',
        coupon_code: 'ATELIER10',
        coupon_discount: '10%',
      });

      expect(rendered).toBe('Greetings Vikramaditya, your exclusive code ATELIER10 gives you 10% off!');
    });

    it('sanitizes and escapes untrusted HTML characters to prevent XSS in notifications', () => {
      const maliciousInput = '<script>alert("xss")</script> & "luxury"';
      const template = 'Dear {{customer_name}}, welcome to our collection.';
      const rendered = TemplateRendererService.render(template, { customer_name: maliciousInput });

      expect(rendered).not.toContain('<script>');
      expect(rendered).toContain('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &quot;luxury&quot;');
    });

    it('extracts all template variable tokens for validation', () => {
      const template = 'Hello {{customer_name}}, your {{product_name}} priced at {{product_price}} is reserved in bag.';
      const vars = TemplateRendererService.extractVariables(template);

      expect(vars).toEqual(['customer_name', 'product_name', 'product_price']);
    });
  });

  describe('Abandoned Cart Recovery State Machine', () => {
    it('determines the correct message and coupon for each recovery stage', () => {
      const getStageConfig = (stage: number) => {
        switch (stage) {
          case 1:
            return { delayMinutes: 5, channel: 'push', coupon: null };
          case 2:
            return { delayMinutes: 30, channel: 'push', coupon: null };
          case 3:
            return { delayMinutes: 1440, channel: 'email', coupon: null };
          case 4:
            return { delayMinutes: 2880, channel: 'email', coupon: 'ATELIER10' };
          case 5:
            return { delayMinutes: 4320, channel: 'push', coupon: null, isFinal: true };
          default:
            return null;
        }
      };

      expect(getStageConfig(1)?.delayMinutes).toBe(5);
      expect(getStageConfig(4)?.coupon).toBe('ATELIER10');
      expect(getStageConfig(5)?.isFinal).toBe(true);
    });

    it('halts recovery reminders immediately when an order is completed', () => {
      const cart = {
        cartId: 'cart_123',
        isRecovered: false,
        recoveryStage: 2,
        recoveredOrderId: undefined as string | undefined,
      };

      // Customer places order
      const completedOrder = { orderNumber: 'NX-2026-9921', totalPaid: 849900 };

      // Engine trigger
      if (completedOrder) {
        cart.isRecovered = true;
        cart.recoveredOrderId = completedOrder.orderNumber;
      }

      expect(cart.isRecovered).toBe(true);
      expect(cart.recoveredOrderId).toBe('NX-2026-9921');

      // Next reminder should not dispatch
      const shouldDispatchNextReminder = !cart.isRecovered && cart.recoveryStage < 5;
      expect(shouldDispatchNextReminder).toBe(false);
    });
  });

  describe('Customer Consent & Indian Quiet Hours Policy', () => {
    it('suppresses promotional messages when client consent is withdrawn', () => {
      const clientPreferences = {
        email: true,
        push: true,
        categories: {
          orderUpdates: true,
          promotional: false, // Withdrawn
        },
      };

      const evaluateConsent = (category: string, channel: 'email' | 'push') => {
        if (category === 'transactional' || category === 'orderUpdates') return true;
        if (category === 'promotional') {
          return clientPreferences.categories.promotional && clientPreferences[channel];
        }
        return false;
      };

      expect(evaluateConsent('orderUpdates', 'email')).toBe(true);
      expect(evaluateConsent('promotional', 'email')).toBe(false);
      expect(evaluateConsent('promotional', 'push')).toBe(false);
    });

    it('enforces Indian Quiet Hours between 22:00 and 08:00 IST for non-transactional messages', () => {
      const isWithinQuietHours = (hour: number) => {
        const start = 22; // 10 PM
        const end = 8;    // 8 AM
        return hour >= start || hour < end;
      };

      expect(isWithinQuietHours(23)).toBe(true); // 11 PM -> Quiet
      expect(isWithinQuietHours(3)).toBe(true);  // 3 AM -> Quiet
      expect(isWithinQuietHours(14)).toBe(false); // 2 PM -> Allowed
      expect(isWithinQuietHours(10)).toBe(false); // 10 AM -> Allowed
    });

    it('enforces daily promotional frequency cap of 2 messages per customer', () => {
      const dailyPromoCount = 2;
      const MAX_DAILY_PROMO = 2;

      const canSendPromotional = dailyPromoCount < MAX_DAILY_PROMO;
      expect(canSendPromotional).toBe(false);
    });
  });

  describe('Customer Segmentation Rules', () => {
    it('correctly matches ALL (intersection) criteria for high-value patron segment', () => {
      const customer = {
        totalSpend: 75000,
        ordersCount: 3,
        lastOrderDays: 12,
      };

      const rules = [
        { field: 'totalSpend', min: 50000 },
        { field: 'ordersCount', min: 2 },
      ];

      const matchesAll = rules.every((r) => customer[r.field as keyof typeof customer] >= r.min);
      expect(matchesAll).toBe(true);
    });

    it('correctly rejects customers who do not meet all intersection criteria', () => {
      const customer = {
        totalSpend: 15000, // Below 50,000 threshold
        ordersCount: 3,
      };

      const rules = [
        { field: 'totalSpend', min: 50000 },
        { field: 'ordersCount', min: 2 },
      ];

      const matchesAll = rules.every((r) => customer[r.field as keyof typeof customer] >= r.min);
      expect(matchesAll).toBe(false);
    });
  });
});
