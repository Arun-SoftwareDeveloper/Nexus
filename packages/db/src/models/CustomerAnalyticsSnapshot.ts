import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerAnalyticsSnapshot extends Document {
  snapshotDate: Date;
  period: 'daily' | 'weekly' | 'monthly';
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  activeCustomers: number;
  guestVisitors: number;
  totalSessions: number;
  avgSessionDuration: number;
  productsViewed: number;
  wishlistAdditions: number;
  cartAdditions: number;
  completedPurchases: number;
  abandonedCarts: number;
  conversionRate: number;
  repeatPurchaseRate: number;
  aovPaise: number;
  revenuePaise: number;
  funnelStages: Array<{
    stage: string;
    users: number;
    dropoff: number;
    conversionRate: number;
  }>;
  regionalMetrics: Array<{
    region: string;
    customers: number;
    revenuePaise: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerAnalyticsSnapshotSchema = new Schema<ICustomerAnalyticsSnapshot>(
  {
    snapshotDate: { type: Date, required: true, index: true },
    period: { type: String, enum: ['daily', 'weekly', 'monthly'], default: 'daily', index: true },
    totalCustomers: { type: Number, default: 0 },
    newCustomers: { type: Number, default: 0 },
    returningCustomers: { type: Number, default: 0 },
    activeCustomers: { type: Number, default: 0 },
    guestVisitors: { type: Number, default: 0 },
    totalSessions: { type: Number, default: 0 },
    avgSessionDuration: { type: Number, default: 0 },
    productsViewed: { type: Number, default: 0 },
    wishlistAdditions: { type: Number, default: 0 },
    cartAdditions: { type: Number, default: 0 },
    completedPurchases: { type: Number, default: 0 },
    abandonedCarts: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 },
    repeatPurchaseRate: { type: Number, default: 0 },
    aovPaise: { type: Number, default: 0 },
    revenuePaise: { type: Number, default: 0 },
    funnelStages: [
      {
        stage: { type: String, required: true },
        users: { type: Number, default: 0 },
        dropoff: { type: Number, default: 0 },
        conversionRate: { type: Number, default: 0 },
      },
    ],
    regionalMetrics: [
      {
        region: { type: String, required: true },
        customers: { type: Number, default: 0 },
        revenuePaise: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

CustomerAnalyticsSnapshotSchema.index({ snapshotDate: -1, period: 1 });

export const CustomerAnalyticsSnapshotModel =
  mongoose.models.CustomerAnalyticsSnapshot ||
  mongoose.model<ICustomerAnalyticsSnapshot>('CustomerAnalyticsSnapshot', CustomerAnalyticsSnapshotSchema);
