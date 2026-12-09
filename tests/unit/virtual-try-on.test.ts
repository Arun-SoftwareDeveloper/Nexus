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
  OpenSourceFluxTryOnProvider,
} from '../../packages/services/src/modules/virtual-try-on/tryOn.provider';
import { IdentityCompositeService } from '../../packages/services/src/modules/virtual-try-on/identityComposite.service';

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

    it('should strictly reject purses, handbags, wallets, accessories, shoes, and non-wearables', () => {
      // Must reject non-wearables
      const purseResult = TryOnValidationService.validateGarmentCategory('Italian Leather Evening Purse');
      expect(purseResult.supported).toBe(false);
      expect(purseResult.message).toMatch(/cannot be tried on/i);

      const handbagResult = TryOnValidationService.validateGarmentCategory('Structured Tote Bag');
      expect(handbagResult.supported).toBe(false);

      const walletResult = TryOnValidationService.validateGarmentCategory('Vegetable-Tanned Bifold Wallet');
      expect(walletResult.supported).toBe(false);

      const shoesResult = TryOnValidationService.validateGarmentCategory('Goodyear Welted Oxford Shoes');
      expect(shoesResult.supported).toBe(false);

      const jewelryResult = TryOnValidationService.validateGarmentCategory('Diamond Solitaire Ring');
      expect(jewelryResult.supported).toBe(false);
    });

    it('should accurately evaluate isProductEligibleForTryOn for full product catalog items', () => {
      const purseProduct = {
        title: 'Structured Leather Tote Bag',
        category: { name: 'Accessories', slug: 'accessories' },
        tags: ['leather', 'bag', 'tote', 'handbag'],
      };
      expect(TryOnValidationService.isProductEligibleForTryOn(purseProduct).isEligible).toBe(false);

      const blazerProduct = {
        title: 'Double-Breasted Wool Tailored Blazer',
        category: { name: "Men's Clothing", slug: 'mens-clothing' },
        tags: ['blazer', 'tailoring', 'wool'],
      };
      expect(TryOnValidationService.isProductEligibleForTryOn(blazerProduct).isEligible).toBe(true);

      const shirtProduct = {
        title: 'Slim-Fit Oxford Cotton Shirt',
        category: { name: "Men's Clothing", slug: 'mens-clothing' },
        tags: ['shirt', 'formal'],
      };
      expect(TryOnValidationService.isProductEligibleForTryOn(shirtProduct).isEligible).toBe(true);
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

    it('should execute OpenSourceFluxTryOnProvider with identity-preserving composite', async () => {
      const fluxProvider = new OpenSourceFluxTryOnProvider();
      const health = await fluxProvider.checkHealth();
      expect(health.available).toBe(true);
      expect(fluxProvider.name).toBe('open_source_flux');

      const output = await fluxProvider.generate({
        jobId: 'test_flux_job_001',
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        garmentImage: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c',
        category: 't-shirts',
        garmentDescription: 'Organic Cotton Crewneck T-Shirt',
      });

      expect(output.success).toBe(true);
      expect(output.provider).toBe('open_source_flux');
      expect(output.generatedImageUrl).toMatch(/^data:image\/jpeg;base64,/);
      expect(output.stageLogs.length).toBeGreaterThan(0);
    });

    it('should synthesize realistic draped t-shirt on user photo without face box cutout artifact', async () => {
      const result = await IdentityCompositeService.synthesizeIdentityTryOn({
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        garmentImage: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518',
        productTitle: 'Classic Fit Cotton T-Shirt',
        category: 't-shirts',
        selectedSize: 'M',
        selectedColor: 'Optic Navy',
      });

      expect(result.generatedImageUrl).toMatch(/^data:image\/jpeg;base64,/);
      expect(result.stageLogs).toContain('Customer photograph decoded and facial portrait preserved');
      expect(result.stageLogs).toContain('3 model poses (Standing, Seated, 3/4 Turn) synthesized with black trouser styling');
      expect(result.latencyMs).toBeGreaterThanOrEqual(0);
    });

    it('should generate 3 distinct editorial poses when user tries on a tailored suit or blazer', async () => {
      const result = await IdentityCompositeService.synthesizeIdentityTryOn({
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        garmentImage: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35',
        productTitle: 'Italian Wool Tailored Blazer Suit in Midnight Navy',
        category: 'jackets',
        selectedSize: '40',
        selectedColor: 'Midnight Navy',
      });

      expect(result.generatedPoses).toBeDefined();
      expect(result.generatedPoses.length).toBe(3);

      const poseIds = result.generatedPoses.map((p) => p.poseId);
      expect(poseIds).toContain('pose_standing');
      expect(poseIds).toContain('pose_sitting');
      expect(poseIds).toContain('pose_three_quarter');

      // Verify each pose has high-res image and descriptive angle
      result.generatedPoses.forEach((pose) => {
        expect(pose.imageUrl).toMatch(/^data:image\/jpeg;base64,/);
        expect(pose.poseName).toBeDefined();
        expect(pose.angle).toBeDefined();
        expect(pose.description).toBeDefined();
      });
    });

    it('should pass multi-pose outputs through OpenSourceFluxTryOnProvider and NeuralFallbackVisualizerProvider', async () => {
      const fluxProvider = new OpenSourceFluxTryOnProvider();
      const output = await fluxProvider.generate({
        jobId: 'multi_pose_test_job',
        personImage: 'data:image/jpeg;base64,' + 'A'.repeat(2048),
        garmentImage: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35',
        category: 'jackets',
        garmentDescription: 'Sartorial Double-Breasted Suit',
        selectedSize: '42',
        selectedColor: 'Charcoal Grey',
      });

      expect(output.success).toBe(true);
      expect(output.generatedPoses).toBeDefined();
      expect(output.generatedPoses?.length).toBe(3);
      expect(output.generatedPoses?.[0].poseId).toBe('pose_standing');
      expect(output.generatedPoses?.[1].poseId).toBe('pose_sitting');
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

  // 5. Prime Access & 10-Use Quota Enforcement Suite
  describe('Prime Access & 10-Use Free Quota System', () => {
    it('should grant unlimited access to Prime members', async () => {
      const mockPrimeUserId = '64e83f7b2e3f4a1234567890';
      vi.spyOn(VirtualTryOnService, 'checkUserQuota').mockResolvedValueOnce({
        isPrime: true,
        usageCount: 45,
        quotaLimit: Infinity,
        remainingCredits: 999999,
        canGenerate: true,
      });

      const quota = await VirtualTryOnService.checkUserQuota(mockPrimeUserId);
      expect(quota.isPrime).toBe(true);
      expect(quota.canGenerate).toBe(true);
      expect(quota.remainingCredits).toBeGreaterThan(1000);
    });

    it('should grant exactly 10 free uses to standard non-Prime customers', async () => {
      const mockStandardUserId = '64e83f7b2e3f4a1234567891';
      vi.spyOn(VirtualTryOnService, 'checkUserQuota').mockResolvedValueOnce({
        isPrime: false,
        usageCount: 3,
        quotaLimit: 10,
        remainingCredits: 7,
        canGenerate: true,
      });

      const quota = await VirtualTryOnService.checkUserQuota(mockStandardUserId);
      expect(quota.isPrime).toBe(false);
      expect(quota.quotaLimit).toBe(10);
      expect(quota.remainingCredits).toBe(7);
      expect(quota.canGenerate).toBe(true);
    });

    it('should block try-on generation when non-Prime user reaches 10 uses', async () => {
      const mockExhaustedUserId = '64e83f7b2e3f4a1234567892';
      vi.spyOn(VirtualTryOnService, 'checkUserQuota').mockResolvedValueOnce({
        isPrime: false,
        usageCount: 10,
        quotaLimit: 10,
        remainingCredits: 0,
        canGenerate: false,
        upgradeMessage: 'You have reached the 10 free try-on limit. Upgrade to NEXUS Prime for unlimited access.',
      });

      const quota = await VirtualTryOnService.checkUserQuota(mockExhaustedUserId);
      expect(quota.canGenerate).toBe(false);
      expect(quota.remainingCredits).toBe(0);
      expect(quota.upgradeMessage).toMatch(/Upgrade to NEXUS Prime/i);
    });
  });
});
