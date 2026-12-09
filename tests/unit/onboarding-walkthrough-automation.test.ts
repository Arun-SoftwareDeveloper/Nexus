import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import {
  connectToDatabase,
  OnboardingTutorialModel,
  OnboardingTriggerModel,
  OnboardingMessageLogModel,
  CustomerTourProgressModel,
  OnboardingPreferenceModel,
} from '../../packages/db/src';
import {
  OnboardingService,
  STOREFRONT_10_STEPS,
  OnboardingTriggerService,
  OnboardingAnalyticsService,
} from '../../packages/services/src';

describe('Phase 9: Product Walkthrough, Client Onboarding & Admin Automation Suite', () => {
  beforeAll(async () => {
    await connectToDatabase();
  });

  beforeEach(async () => {
    // Clear test collections
    try {
      await OnboardingTutorialModel.deleteMany({ slug: { $regex: /^test-/ } });
      await CustomerTourProgressModel.deleteMany({ sessionId: { $regex: /^test_sess_/ } });
      await OnboardingMessageLogModel.deleteMany({ idempotencyKey: { $regex: /^test_/ } });
    } catch {}
  });

  // 1. Customer-Facing 10-Step Walkthrough & Progress Tracking
  describe('Customer Walkthrough & 10-Step Guided Tour', () => {
    it('should define all 10 customer walkthrough steps covering full lifecycle', () => {
      expect(STOREFRONT_10_STEPS.length).toBe(10);
      expect(STOREFRONT_10_STEPS[0].id).toBe('auth_access');
      expect(STOREFRONT_10_STEPS[1].id).toBe('homepage_nav');
      expect(STOREFRONT_10_STEPS[2].id).toBe('category_browse');
      expect(STOREFRONT_10_STEPS[3].id).toBe('search_filters');
      expect(STOREFRONT_10_STEPS[4].id).toBe('product_details');
      expect(STOREFRONT_10_STEPS[5].id).toBe('cart_addition');
      expect(STOREFRONT_10_STEPS[6].id).toBe('cart_management');
      expect(STOREFRONT_10_STEPS[7].id).toBe('checkout_payment');
      expect(STOREFRONT_10_STEPS[8].id).toBe('order_tracking');
      expect(STOREFRONT_10_STEPS[9].id).toBe('profile_management');
    });

    it('should track step-by-step progress, completion and feedback', async () => {
      const sessionId = `test_sess_${Date.now()}`;
      const initial = await OnboardingService.getTourProgress(sessionId);
      expect(initial.currentStep).toBe(1);
      expect(initial.isCompleted).toBe(false);

      // Advance step 1 -> step 2
      const step2 = await OnboardingService.updateTourStep(sessionId, 1, 'NEXT');
      expect(step2?.currentStep).toBe(2);
      expect(step2?.completedSteps).toContain(1);

      // Complete tour with rating feedback
      const finished = await OnboardingService.updateTourStep(sessionId, 10, 'COMPLETE', {
        rating: 5,
        comment: 'Super intuitive tour!',
      });
      expect(finished?.isCompleted).toBe(true);
      expect(finished?.feedbackRating).toBe(5);
      expect(finished?.feedbackComment).toBe('Super intuitive tour!');
    });

    it('should support skip, replay, and resume actions', async () => {
      const sessionId = `test_sess_skip_${Date.now()}`;
      const skipped = await OnboardingService.updateTourStep(sessionId, 3, 'SKIP');
      expect(skipped?.isSkipped).toBe(true);

      // Replay / Reset
      const replayed = await OnboardingService.updateTourStep(sessionId, 1, 'RESET');
      expect(replayed?.isSkipped).toBe(false);
      expect(replayed?.isCompleted).toBe(false);
      expect(replayed?.currentStep).toBe(1);
    });
  });

  // 2. Tutorial Video Management
  describe('Tutorial Video Management & Categorization', () => {
    it('should seed and retrieve tutorials filtered by audience and module', async () => {
      const tutorials = await OnboardingService.getTutorials({ audience: 'CUSTOMER' });
      expect(tutorials.length).toBeGreaterThanOrEqual(1);

      const customerTut = tutorials.find((t) => t.audience === 'CUSTOMER');
      expect(customerTut).toBeDefined();
      expect(customerTut?.videoUrl).toBeDefined();
      expect(customerTut?.chapters?.length).toBeGreaterThan(0);
    });

    it('should allow admin to create, update, and record video views', async () => {
      const created = await OnboardingService.createTutorial({
        title: 'Test Admin Seller Central Guide',
        slug: `test-seller-${Date.now()}`,
        description: 'Test walkthrough for seller onboarding.',
        audience: 'CLIENT_ADMIN',
        module: 'SELLER_CENTRAL',
        videoUrl: '/videos/admin-walkthrough.webm',
        durationSeconds: 180,
      });

      expect(created._id).toBeDefined();
      expect(created.audience).toBe('CLIENT_ADMIN');

      await OnboardingService.recordVideoView(created._id.toString(), true);
      const updated = await OnboardingTutorialModel.findById(created._id);
      expect(updated?.viewCount).toBe(1);
      expect(updated?.completionCount).toBe(1);

      // Cleanup
      await OnboardingService.deleteTutorial(created._id.toString());
    });
  });

  // 3. Trigger Point Automation & Multi-Channel Communication
  describe('Trigger Point Automation & Multi-Channel Dispatch', () => {
    it('should configure 10 automated lifecycle trigger points', async () => {
      const triggers = await OnboardingTriggerService.getAllTriggers();
      expect(triggers.length).toBeGreaterThanOrEqual(10);

      const events = triggers.map((t) => t.event);
      expect(events).toContain('NEW_CUSTOMER_REGISTRATION');
      expect(events).toContain('FIRST_LOGIN');
      expect(events).toContain('FIRST_PRODUCT_VIEW');
      expect(events).toContain('FIRST_CART_ADD');
      expect(events).toContain('CHECKOUT_START');
      expect(events).toContain('FIRST_ORDER_SUCCESS');
      expect(events).toContain('CUSTOMER_INACTIVE_PERIOD');
      expect(events).toContain('NEW_ADMIN_CREATED');
      expect(events).toContain('NEW_STAFF_ADDED');
      expect(events).toContain('NEW_FEATURE_RELEASE');
    });

    it('should render template variables and dispatch multi-channel message', async () => {
      const result = await OnboardingTriggerService.evaluateAndDispatch('NEW_CUSTOMER_REGISTRATION', {
        name: 'Arun Ramasamy',
        email: `test_arun_${Date.now()}@demo.com`,
        phone: '+919876543210',
      });

      expect(result.dispatched).toBeGreaterThanOrEqual(1);
      expect(result.logs.length).toBeGreaterThanOrEqual(1);
      const firstLog = result.logs[0];
      expect(firstLog.subject).toContain('Arun Ramasamy');
      expect(firstLog.status).toBe('DELIVERED');
      expect(firstLog.idempotencyKey).toBeDefined();
    });

    it('should enforce idempotency and prevent duplicate dispatches', async () => {
      const testEmail = `test_idempotent_${Date.now()}@demo.com`;
      const firstRun = await OnboardingTriggerService.evaluateAndDispatch('FIRST_LOGIN', {
        name: 'Idempotency Test User',
        email: testEmail,
      });
      expect(firstRun.dispatched).toBeGreaterThanOrEqual(1);

      // Second immediate run should be deduplicated by idempotency key
      const secondRun = await OnboardingTriggerService.evaluateAndDispatch('FIRST_LOGIN', {
        name: 'Idempotency Test User',
        email: testEmail,
      });
      expect(secondRun.dispatched).toBe(0); // Deduplicated!
    });

    it('should strictly respect customer opt-out and legal consent restrictions', async () => {
      const optedOutUserId = new mongoose.Types.ObjectId();
      await OnboardingPreferenceModel.create({
        scope: 'CUSTOMER',
        userId: optedOutUserId,
        marketingConsentGiven: false, // Revoked consent
        optedOutChannels: ['EMAIL', 'WHATSAPP'],
      });

      const result = await OnboardingTriggerService.evaluateAndDispatch('CUSTOMER_INACTIVE_PERIOD', {
        userId: optedOutUserId.toString(),
        name: 'Opted Out Customer',
        email: 'optout@demo.com',
      });

      // Marketing message must be skipped under privacy governance
      expect(result.dispatched).toBe(0);
      expect(result.skippedOptOut).toBeGreaterThanOrEqual(1);
    });

    it('should allow admin to manually dispatch a tutorial message', async () => {
      const log = await OnboardingTriggerService.manualSend({
        recipientEmail: 'manual_cust@demo.com',
        recipientName: 'VIP Customer',
        channel: 'EMAIL',
        subject: 'Custom Nexus Atelier Walkthrough',
        body: 'Here is your personalized luxury tailoring walkthrough.',
      });

      expect(log.status).toBe('DELIVERED');
      expect(log.recipientEmail).toBe('manual_cust@demo.com');
      expect(log.subject).toBe('Custom Nexus Atelier Walkthrough');
    });
  });

  // 4. Analytics & Telemetry Reporting
  describe('Onboarding Analytics & Delivery Telemetry', () => {
    it('should generate analytics summary with delivery and engagement rates', async () => {
      const summary = await OnboardingAnalyticsService.getAnalyticsSummary();
      expect(summary.totalMessagesSent).toBeGreaterThanOrEqual(0);
      expect(summary.deliveryStatusBreakdown).toBeDefined();
      expect(summary.channelBreakdown).toBeDefined();
      expect(summary.tourMetrics.completionRatePercent).toBeGreaterThanOrEqual(0);
      expect(summary.videoTutorialMetrics.totalVideos).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(summary.triggerPerformance)).toBe(true);
      expect(Array.isArray(summary.recentLogs)).toBe(true);
    });
  });
});
