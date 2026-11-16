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
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(config.db.uri, opts).then((m) => {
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

