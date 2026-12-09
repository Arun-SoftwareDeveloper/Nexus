import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
  connectToDatabase,
  CustomerSegmentModel,
  CampaignModel,
  CampaignVariantModel,
  CampaignEventModel,
  CampaignAttributionModel,
  SuppressionListModel,
  UserModel,
  OrderModel,
} from '@nexus/db';
import { CustomerSegmentationService } from '../../packages/services/src/modules/customer-segmentation.service';
import { CampaignOrchestratorService } from '../../packages/services/src/modules/campaign-orchestrator.service';
import mongoose from 'mongoose';

describe('Phase 19: Advanced Customer Segmentation, Dynamic Regional Filters & Campaign Analytics', () => {
  const tenantTrends = 'trends';
  const tenantFashion = 'fashion-store';
  const tenantNexus = 'nexus';

  let testCustomerId: mongoose.Types.ObjectId;
  const testCustomerEmail = 'chennai.vip@demo.com';

  beforeAll(async () => {
    await connectToDatabase();

    // Clean test records
    await CustomerSegmentModel.deleteMany({ tenantId: { $in: [tenantTrends, tenantFashion] } });
    await CampaignModel.deleteMany({ tenantId: { $in: [tenantTrends, tenantFashion] } });
    await CampaignVariantModel.deleteMany({ tenantId: { $in: [tenantTrends, tenantFashion] } });
    await CampaignEventModel.deleteMany({ tenantId: { $in: [tenantTrends, tenantFashion] } });
    await CampaignAttributionModel.deleteMany({ tenantId: { $in: [tenantTrends, tenantFashion] } });
    await SuppressionListModel.deleteMany({ tenantId: { $in: [tenantTrends, tenantFashion] } });

    // Seed test customer residing in Chennai, Tamil Nadu
    testCustomerId = new mongoose.Types.ObjectId();
    await UserModel.deleteOne({ email: testCustomerEmail });
    await UserModel.create({
      _id: testCustomerId,
      email: testCustomerEmail,
      firstName: 'Karthik',
      lastName: 'Ramasamy',
      role: 'customer',
      isEmailVerified: true,
      accountStatus: 'ACTIVE',
      addresses: [
        {
          fullName: 'Karthik Ramasamy',
          phone: '+919876543210',
          addressLine1: '14 Cathedral Road',
          city: 'Chennai',
          state: 'Tamil Nadu',
          pinCode: '600002',
          country: 'India',
          isDefault: true,
        },
      ],
      preferredRegion: 'Tamil Nadu',
    });

    const testAddress = {
      fullName: 'Karthik Ramasamy',
      phone: '+919876543210',
      addressLine1: '14 Cathedral Road',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pinCode: '600002',
      country: 'India',
      isDefault: true,
    };

    // Seed test order for customer
    await OrderModel.create({
      orderNumber: `ORD-TN-${Date.now()}`,
      userId: testCustomerId,
      tenantId: tenantTrends,
      subtotal: 1059322,
      discountAmount: 0,
      shippingCharge: 0,
      taxTotal: 190678,
      grandTotal: 1250000, // ₹12,500 in paise
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      status: 'delivered',
      shippingAddress: testAddress,
      billingAddress: testAddress,
      items: [
        {
          productId: new mongoose.Types.ObjectId(),
          variantId: 'VAR-1',
          sku: 'SKU-BLAZER-01',
          title: 'Trends Italian Linen Blazer',
          image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35',
          attributeCombination: { Size: '40', Color: 'Navy' },
          quantity: 1,
          unitPrice: 1059322,
          totalPrice: 1059322,
          gstRate: 18,
          gstAmount: 190678,
        },
      ],
    });
  });

  afterAll(async () => {
    await UserModel.deleteOne({ email: testCustomerEmail });
    await OrderModel.deleteMany({ customerId: testCustomerId });
  });

  describe('1. Geographic & Regional Dependent Hierarchy', () => {
    it('should return complete state list and Tamil Nadu dependent districts & PIN codes', async () => {
      const geoAll = await CustomerSegmentationService.getGeographicOptions(tenantTrends);
      expect(geoAll.states).toContain('Tamil Nadu');
      expect(geoAll.states).toContain('Karnataka');
      expect(geoAll.countries).toContain('India');

      // Filter by state = Tamil Nadu
      const geoTN = await CustomerSegmentationService.getGeographicOptions(tenantTrends, {
        state: 'Tamil Nadu',
      });
      expect(geoTN.districts).toContain('Chennai');
      expect(geoTN.districts).toContain('Madurai');
      expect(geoTN.cities).toContain('Chennai');
      expect(geoTN.pinCodes).toContain('600001');
      expect(geoTN.pinCodes).toContain('600002');
    });

    it('should filter dependent cities and postal codes when district is selected', async () => {
      const geoChennai = await CustomerSegmentationService.getGeographicOptions(tenantTrends, {
        state: 'Tamil Nadu',
        district: 'Chennai',
      });
      expect(geoChennai.cities).toContain('Chennai');
      expect(geoChennai.pinCodes).toContain('600002');
    });
  });

  describe('2. Dynamic Customer Segmentation & Audience Preview', () => {
    it('should preview audience count, city breakdown, and tier distribution for Chennai/Tamil Nadu', async () => {
      const preview = await CustomerSegmentationService.previewSegmentAudience(tenantTrends, {
        geographicFilter: {
          states: ['Tamil Nadu'],
          cities: ['Chennai'],
          pinCodes: ['600002'],
        },
        profileFilter: {
          isEmailVerified: true,
        },
      });

      expect(preview.totalCount).toBeGreaterThanOrEqual(1);
      expect(preview.cityBreakdown.some((c) => c.city === 'Chennai')).toBe(true);
      expect(preview.sampleUsers.some((u) => u.email === testCustomerEmail)).toBe(true);
      expect(preview.consentedChannels.email).toBeGreaterThanOrEqual(1);
    });

    it('should exclude unsubscribed or bounced customers when suppression list check is active', async () => {
      // Add test customer to suppression list
      await SuppressionListModel.create({
        tenantId: tenantTrends,
        target: testCustomerEmail,
        channel: 'email',
        reason: 'UNSUBSCRIBED',
      });

      const previewAfterSuppression = await CustomerSegmentationService.previewSegmentAudience(tenantTrends, {
        geographicFilter: {
          states: ['Tamil Nadu'],
          cities: ['Chennai'],
        },
        suppressUnsubscribed: true,
      });

      expect(previewAfterSuppression.sampleUsers.some((u) => u.email === testCustomerEmail)).toBe(false);

      // Clean suppression entry
      await SuppressionListModel.deleteOne({ tenantId: tenantTrends, target: testCustomerEmail });
    });
  });

  describe('3. Multi-Tenant Isolation & Segment Governance', () => {
    let trendsSegmentId: string;

    it('should allow Trends to create a regional segment in its isolated tenant space', async () => {
      const segment = await CustomerSegmentationService.saveSegment(
        tenantTrends,
        {
          name: 'Trends Chennai Premium Shoppers',
          description: 'High-value apparel shoppers in Chennai & Madurai',
          isDynamic: true,
          geographicFilter: {
            states: ['Tamil Nadu'],
            cities: ['Chennai', 'Madurai'],
            pinCodes: ['600001', '600002', '625001'],
          },
          profileFilter: {
            minSpendInr: 5000,
          },
        },
        {
          userId: 'user_trends_1',
          email: 'trends.owner@demo.com',
          role: 'TENANT_OWNER',
          tenantId: tenantTrends,
        }
      );

      expect(segment.id).toBeDefined();
      expect(segment.name).toBe('Trends Chennai Premium Shoppers');
      trendsSegmentId = segment.id;
    });

    it('should prevent Fashion Store user from viewing Trends segments (Strict Tenant Isolation)', async () => {
      await expect(
        CustomerSegmentationService.getTenantSegments(tenantTrends, {
          role: 'TENANT_OWNER',
          tenantId: tenantFashion,
        })
      ).rejects.toThrow(/Forbidden/);
    });

    it('should allow Nexus Super Admin to inspect Trends segments', async () => {
      const segments = await CustomerSegmentationService.getTenantSegments(tenantTrends, {
        role: 'PLATFORM_SUPER_ADMIN',
        tenantId: tenantNexus,
      });

      expect(segments.some((s) => s.id === trendsSegmentId)).toBe(true);
    });
  });

  describe('4. Regional Campaign Management & A/B Testing Execution', () => {
    let campaignId: string;

    it('should create regional campaign with English (Variant A) and Tamil (Variant B) variants', async () => {
      const result = await CampaignOrchestratorService.createRegionalCampaign(
        tenantTrends,
        {
          name: 'Trends Pongal Festive Apparel Drop',
          description: 'Exclusive tailored linen and festive garments for Tamil Nadu',
          channel: 'EMAIL',
          regionalTargeting: {
            states: ['Tamil Nadu'],
            cities: ['Chennai', 'Madurai'],
            pinCodes: ['600001', '600002', '625001'],
            languages: ['en', 'ta'],
          },
          abTesting: {
            enabled: true,
            variantA: {
              subject: 'Elevate Your Festive Style — Trends Exclusive Festive Collection',
              content: 'Discover hand-tailored blazers and luxury linens crafted for elegance.',
              language: 'en',
            },
            variantB: {
              subject: 'பொங்கல் திருநாள் சிறப்பு சலுகைகள் — Trends பிரத்யேக ஆடை தொகுப்பு',
              content: 'பாரம்பரியமும் நளினமும் இணைந்த பிரத்யேக ஆடைகள் உங்களுக்காக.',
              language: 'ta',
            },
            splitRatio: 50,
          },
          discountCode: 'PONGAL2026',
        },
        {
          userId: 'user_trends_1',
          role: 'TENANT_OWNER',
          tenantId: tenantTrends,
        }
      );

      expect(result.campaign).toBeDefined();
      expect(result.campaign.name).toBe('Trends Pongal Festive Apparel Drop');
      expect(result.variants).toHaveLength(2);
      expect(result.variants[0].language).toBe('en');
      expect(result.variants[1].language).toBe('ta');

      campaignId = result.campaign._id.toString();
    });

    it('should launch campaign, dispatch events and log delivery telemetry', async () => {
      const launch = await CampaignOrchestratorService.launchCampaign(
        tenantTrends,
        campaignId,
        {
          role: 'TENANT_OWNER',
          tenantId: tenantTrends,
        }
      );

      expect(launch.success).toBe(true);
      expect(launch.totalSent).toBeGreaterThanOrEqual(1);
      expect(launch.totalDelivered).toBeGreaterThanOrEqual(1);

      // Verify campaign status updated in MongoDB
      const doc = await CampaignModel.findById(campaignId).lean();
      expect(doc?.status).toBe('completed');
    });

    it('should record engagement events (OPEN, CLICK) and track conversion attribution', async () => {
      // Simulate Variant B (Tamil) open and click from Chennai
      await CampaignOrchestratorService.recordCampaignInteraction(
        tenantTrends,
        campaignId,
        'B',
        testCustomerEmail,
        'OPENED',
        'Chennai'
      );

      await CampaignOrchestratorService.recordCampaignInteraction(
        tenantTrends,
        campaignId,
        'B',
        testCustomerEmail,
        'CLICKED',
        'Chennai'
      );

      // Simulate verified purchase attribution with refund deduction
      const grossPaise = 850000; // ₹8,500
      const refundPaise = 50000; // ₹500
      await CampaignOrchestratorService.recordOrderAttribution(
        tenantTrends,
        `ORD-ATTRIB-${Date.now()}`,
        testCustomerEmail,
        grossPaise,
        refundPaise,
        campaignId,
        'B'
      );

      // Verify campaign document aggregated counters
      const updatedCampaign = await CampaignModel.findById(campaignId).lean();
      expect(updatedCampaign?.stats?.openedCount).toBeGreaterThanOrEqual(1);
      expect(updatedCampaign?.stats?.clickedCount).toBeGreaterThanOrEqual(1);
      expect(updatedCampaign?.stats?.convertedCount).toBeGreaterThanOrEqual(1);
      expect(updatedCampaign?.stats?.recoveredRevenuePaise).toBeGreaterThanOrEqual(grossPaise - refundPaise);
    });

    it('should calculate complete campaign analytics with A/B testing confidence and net revenue', async () => {
      const analytics = await CampaignOrchestratorService.getCampaignAnalytics(
        tenantTrends,
        campaignId,
        {
          role: 'TENANT_OWNER',
          tenantId: tenantTrends,
        }
      );

      expect(analytics.campaignId).toBe(campaignId);
      expect(analytics.grossRevenueInr).toBe(8500);
      expect(analytics.refundedRevenueInr).toBe(500);
      expect(analytics.netRevenueInr).toBe(8000); // 8500 - 500 = 8000 net revenue
      expect(analytics.openRatePercent).toBeGreaterThan(0);
      expect(analytics.clickThroughRatePercent).toBeGreaterThan(0);

      // A/B test results check
      expect(analytics.abTestResults).toBeDefined();
      expect(analytics.abTestResults?.variantB.conversions).toBeGreaterThanOrEqual(1);
      expect(analytics.abTestResults?.confidenceScorePercent).toBeGreaterThanOrEqual(50);
      expect(analytics.cityPerformance.some((c) => c.city === 'Chennai')).toBe(true);
    });

    it('should generate AI marketing insights grounded in regional performance metrics', async () => {
      const insights = await CampaignOrchestratorService.getAiMarketingInsights(tenantTrends);
      expect(insights.length).toBeGreaterThanOrEqual(2);
      expect(insights.some((i) => i.title.includes('Chennai'))).toBe(true);
    });
  });
});
