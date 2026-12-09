import mongoose from 'mongoose';
import { config } from '@nexus/config';

// Cache connection across serverless / route handler warm invocations
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };
if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      bufferCommands: false,
      minPoolSize: 2,
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      w: 'majority',
    };

    cached.promise = mongoose.connect(config.db.uri, opts).then((m) => {
      m.connection.on('disconnected', () => {
        cached.conn = null;
        cached.promise = null;
      });
      m.connection.on('error', () => {
        cached.conn = null;
        cached.promise = null;
      });
      return m;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export * from './models/User';
export * from './models/AdminUser';
export * from './models/Category';
export * from './models/Product';
export * from './models/Cart';
export * from './models/Order';
export * from './models/Coupon';
export * from './models/AuditLog';
export * from './models/SystemSetting';
export * from './models/Review';
export * from './models/QuestionAnswer';
export * from './models/LoyaltyAccount';
export * from './models/Subscription';
export * from './models/ProductBundle';
export * from './models/Warehouse';
export * from './models/Vendor';
export * from './models/LiveShoppingEvent';
export * from './models/FeatureFlag';
export * from './models/Notification';
export * from './models/PushSubscription';
export * from './models/NotificationPreference';
export * from './models/Campaign';
export * from './models/CampaignDelivery';
export * from './models/AutomationWorkflow';
export * from './models/WorkflowExecution';
export * from './models/CustomerSegment';
export * from './models/AbandonedCart';
export * from './models/CommunicationProvider';
export * from './models/ConsentRecord';
export * from './models/Transaction';
export * from './models/Refund';
export * from './models/ReturnRequest';
export * from './models/ApprovalRequest';
export * from './models/VirtualTryOn';
export * from './models/Wishlist';
export * from './models/Address';
export * from './models/RecentlyViewed';
export * from './models/CouponUsage';
export * from './models/SearchHistory';
export * from './models/SupportTicket';
export * from './models/Language';
export * from './models/RegionalSettings';
export * from './models/LocalizedContent';
export * from './models/UserLanguagePreference';
export * from './models/TranslationJob';
export * from './models/VoiceUsageLog';
export * from './models/CourierProvider';
export * from './models/CourierPerformance';
export * from './models/CourierServiceability';
export * from './models/Shipment';
export * from './models/CourierSwitchRequest';
export * from './models/DeliveryFeedback';
export * from './models/DeliveryIssue';
export * from './models/CourierWebhookEvent';
export * from './models/DeliverySupportTicket';

// Phase 20 Customer Intelligence Models
export * from './models/CustomerActivityEvent';
export * from './models/CustomerSession';
export * from './models/CustomerProfile';
export * from './models/CustomerProductInterest';
export * from './models/CustomerAnalyticsSnapshot';

// Multi-Tenant Brand-Wise Commerce Architecture Models (Amazon Seller Central)
export * from './models/Tenant';
export * from './models/TenantSettings';
export * from './models/TenantBrand';
export * from './models/TenantUser';
export * from './models/TenantRole';
export * from './models/TenantPermission';
export * from './models/TenantProduct';
export * from './models/TenantCategory';
export * from './models/TenantInventory';
export * from './models/TenantOrder';
export * from './models/TenantWarehouse';
export * from './models/TenantCampaign';
export * from './models/TenantAuditLog';
export * from './models/TenantSubscription';
export * from './models/TenantApproval';

// Advanced Customer Segmentation, Dynamic Regional Filters & Campaign Analytics Models
export * from './models/CustomerSegmentMembership';
export * from './models/CampaignAudienceSnapshot';
export * from './models/CampaignVariant';
export * from './models/CampaignEvent';
export * from './models/CampaignAttribution';
export * from './models/CampaignCoupon';
export * from './models/MarketingConsent';
export * from './models/CommunicationPreference';
export * from './models/SuppressionList';
export * from './models/CampaignApproval';
export * from './models/CampaignAnalyticsSnapshot';

// E-commerce Application – Product Walkthrough, Client Onboarding & Admin Automation Models
export * from './models/OnboardingTutorial';
export * from './models/OnboardingTrigger';
export * from './models/OnboardingMessageLog';
export * from './models/CustomerTourProgress';
export * from './models/OnboardingPreference';
export * from './models/IdempotencyKey';
export * from './models/OutboxEvent';

