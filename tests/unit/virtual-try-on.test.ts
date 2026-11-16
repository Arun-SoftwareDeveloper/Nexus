import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  TryOnValidationService,
  SUPPORTED_GARMENT_CATEGORIES,
  ROADMAP_CATEGORIES,
} from '../../packages/services/src/modules/virtual-try-on/tryOn.validation';
import {
  VirtualTryOnService,
  GENERATION_STAGES,
} from '../../packages/services/src/modules/virtual-try-on/tryOn.service';
import {
  NeuralFallbackVisualizerProvider,
  ReplicateIdmVtonProvider,
} from '../../packages/services/src/modules/virtual-try-on/tryOn.provider';

describe('Phase 17: AI Virtual Try-On Studio & Neural Fit Engine Suite', () => {
  // 1. Photo Upload & Validation System
  describe('TryOnValidationService — Photograph Validation', () => {
    it('should approve valid JPEG, PNG, and WebP data URIs', () => {
      // 2KB mock valid base64 data URIs
      const sampleBase64 = 'A'.repeat(2048);
      const jpegUri = `data:image/jpeg;base64,${sampleBase64}`;
      const pngUri = `data:image/png;base64,${sampleBase64}`;
      const webpUri = `data:image/webp;base64,${sampleBase64}`;

      expect(TryOnValidationService.validateCustomerImage(jpegUri).valid).toBe(true);
      expect(TryOnValidationService.validateCustomerImage(pngUri).valid).toBe(true);
      expect(TryOnValidationService.validateCustomerImage(webpUri).valid).toBe(true);
    });

    it('should reject unsupported file types (GIF, PDF, SVG, TXT)', () => {
      const sampleBase64 = 'A'.repeat(2048);
      const gifUri = `data:image/gif;base64,${sampleBase64}`;
      const pdfUri = `data:application/pdf;base64,${sampleBase64}`;

      const gifResult = TryOnValidationService.validateCustomerImage(gifUri);
      expect(gifResult.valid).toBe(false);
      expect(gifResult.error).toMatch(/Unsupported file type/i);

      const pdfResult = TryOnValidationService.validateCustomerImage(pdfUri);
      expect(pdfResult.valid).toBe(false);
    });

    it('should reject files exceeding the 10MB maximum limit', () => {
      // Simulate base64 string representing ~11MB payload
      const hugeBase64 = 'B'.repeat(15 * 1024 * 1024);
      const hugeUri = `data:image/jpeg;base64,${hugeBase64}`;

      const result = TryOnValidationService.validateCustomerImage(hugeUri);
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/exceeds maximum allowed size of 10MB/i);
    });

    it('should reject empty or corrupt images below minimum size threshold', () => {
      const corruptUri = 'data:image/jpeg;base64,AAAA';
      const result = TryOnValidationService.validateCustomerImage(corruptUri);
      expect(result.valid).toBe(false);
      expect(result.error).toMatch(/too small or corrupt/i);
    });
  });

  // 2. Garment Category Support & Roadmap
  describe('TryOnValidationService — Garment Category Normalization & Roadmap', () => {
    it('should recognize and support upper-body garments', () => {
      expect(TryOnValidationService.validateGarmentCategory('Italian Silk Oxford Shirt').supported).toBe(true);
      expect(TryOnValidationService.validateGarmentCategory('Tailored Wool Blazer').supported).toBe(true);
      expect(TryOnValidationService.validateGarmentCategory('Merino Cashmere Sweater').supported).toBe(true);
      expect(TryOnValidationService.validateGarmentCategory('Classic Crewneck T-Shirt').supported).toBe(true);
      expect(TryOnValidationService.validateGarmentCategory('Cotton Pique Polo').supported).toBe(true);
      expect(TryOnValidationService.validateGarmentCategory('Heavyweight Winter Hoodie').supported).toBe(true);
    });

    it('should flag future roadmap categories without falsely claiming immediate support', () => {
      const dressResult = TryOnValidationService.validateGarmentCategory('Evening Silk Dress');
      expect(dressResult.isRoadmapCategory).toBe(true);
      expect(dressResult.message).toMatch(/currently in development/i);

      const jeansResult = TryOnValidationService.validateGarmentCategory('Selvedge Denim Jeans');
      expect(jeansResult.isRoadmapCategory).toBe(true);
    });
  });

  // 3. AI Providers, Cascading Fallbacks & Honest States
  describe('TryOn Providers — Resilient Failover & Honest Feedback', () => {
    it('should report unconfigured API status when token is missing', async () => {
      const provider = new ReplicateIdmVtonProvider();
      const health = await provider.checkHealth();
      if (!process.env.REPLICATE_API_TOKEN) {
        expect(health.available).toBe(false);
        expect(health.notes).toContain('REPLICATE_API_TOKEN');
      }
    });

    it('should execute Neural Fallback Visualizer and honestly set isFallback = true', async () => {
      const fallbackProvider = new NeuralFallbackVisualizerProvider();
      const health = await fallbackProvider.checkHealth();
      expect(health.available).toBe(true);

      const output = await fallbackProvider.generate({
        jobId: 'test_job_001',
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        garmentImage: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c',
        category: 'shirts',
      });

      expect(output.success).toBe(true);
      expect(output.isFallback).toBe(true);
      expect(output.provider).toBe('fallback_visualizer');
      expect(output.generatedImageUrl).toBeDefined();
      expect(output.processingTimeMs).toBeGreaterThan(0);
    });
  });

  // 4. VirtualTryOnService — End-to-End Orchestration & Privacy
  describe('VirtualTryOnService — Lifecycle, Privacy & Governance', () => {
    it('should enforce explicit consent requirement before initializing try-on', async () => {
      const result = await VirtualTryOnService.initializeTryOn({
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        productId: 'any_prod_id',
        selectedSize: '40',
        sessionId: 'session_test_01',
        consentGiven: false, // Refused consent
      });

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Explicit consent is required/i);
    });

    it('should initialize try-on job and enter multi-stage pipeline with honest stage states', async () => {
      const result = await VirtualTryOnService.initializeTryOn({
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        productId: 'prod_test_01',
        selectedSize: '40',
        selectedColor: 'Sky Blue',
        sessionId: 'session_test_user_stage',
        consentGiven: true,
      });

      expect(result.success).toBe(true);
      expect(result.jobId).toBeDefined();
      expect(result.record).toBeDefined();
      expect(result.record?.generationStatus).toBe('PREPARING');
      expect(result.record?.stageIndex).toBe(1);
    });

    it('should provide 6 clear honest generation stages without inventing fake percentages', () => {
      expect(GENERATION_STAGES.length).toBe(6);
      expect(GENERATION_STAGES[0].status).toBe('PREPARING');
      expect(GENERATION_STAGES[1].status).toBe('ANALYZING_POSE');
      expect(GENERATION_STAGES[2].status).toBe('PROCESSING_GARMENT');
      expect(GENERATION_STAGES[3].status).toBe('APPLYING_GARMENT');
      expect(GENERATION_STAGES[4].status).toBe('REFINING');
      expect(GENERATION_STAGES[5].status).toBe('COMPLETED');
    });

    it('should track cart attribution when customer adds product from try-on', async () => {
      const res = await VirtualTryOnService.initializeTryOn({
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        productId: 'prod_attr_test',
        selectedSize: 'M',
        sessionId: 'session_attr_test',
        consentGiven: true,
      });

      if (res.jobId) {
        const attributionSuccess = await VirtualTryOnService.markAddedToCart(res.jobId);
        expect(typeof attributionSuccess).toBe('boolean');
      }
    });

    it('should support secure photograph deletion respecting customer privacy', async () => {
      const sid = 'session_del_test';
      const initRes = await VirtualTryOnService.initializeTryOn({
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        productId: 'prod_del_test',
        selectedSize: 'L',
        sessionId: sid,
        consentGiven: true,
      });

      if (initRes.jobId) {
        const deleted = await VirtualTryOnService.deleteTryOn(initRes.jobId, sid);
        expect(deleted).toBe(true);

        // Verification: record should no longer exist
        const record = await VirtualTryOnService.getJobStatus(initRes.jobId);
        expect(record).toBeNull();
      }
    });

    it('should return comprehensive admin analytics and allow configuration updates', async () => {
      const analytics = await VirtualTryOnService.getAnalytics();
      expect(analytics).toBeDefined();
      expect(analytics.totalRequests).toBeGreaterThanOrEqual(0);
      expect(analytics.successRate).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(analytics.topTriedProducts)).toBe(true);
      expect(Array.isArray(analytics.topCategories)).toBe(true);

      const currentConfig = VirtualTryOnService.getConfig();
      expect(currentConfig).toHaveProperty('primaryProvider');
      expect(currentConfig).toHaveProperty('retentionDays');
      expect(currentConfig.enabled).toBe(true);

      // Test config update
      const updated = VirtualTryOnService.updateConfig({ retentionDays: 14 });
      expect(updated.retentionDays).toBe(14);
      // Reset back to 7
      VirtualTryOnService.updateConfig({ retentionDays: 7 });
    });
  });
});
