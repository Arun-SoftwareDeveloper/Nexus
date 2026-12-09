import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantSubscription extends Document {
  tenantId: string;
  subscriptionId: string;
  plan: 'FREE' | 'STARTER' | 'GROWTH' | 'ENTERPRISE' | 'UNLIMITED';
  billingCycle: 'MONTHLY' | 'ANNUAL' | 'LIFETIME';
  pricePaise: number;
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELLED' | 'TRIAL';
  maxProducts: number;
  maxMonthlyOrders: number;
  maxTeamMembers: number;
  marketplaceFeePercent: number;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSubscriptionSchema = new Schema<ITenantSubscription>(
  {
    tenantId: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    subscriptionId: { type: String, required: true, unique: true, index: true },
    plan: {
      type: String,
      enum: ['FREE', 'STARTER', 'GROWTH', 'ENTERPRISE', 'UNLIMITED'],
      default: 'GROWTH',
      index: true,
    },
    billingCycle: {
      type: String,
      enum: ['MONTHLY', 'ANNUAL', 'LIFETIME'],
      default: 'MONTHLY',
    },
    pricePaise: { type: Number, default: 499900 }, // ₹4,999/mo
    status: {
      type: String,
      enum: ['ACTIVE', 'PAST_DUE', 'CANCELLED', 'TRIAL'],
      default: 'ACTIVE',
      index: true,
    },
    maxProducts: { type: Number, default: 5000 },
    maxMonthlyOrders: { type: Number, default: 20000 },
    maxTeamMembers: { type: Number, default: 25 },
    marketplaceFeePercent: { type: Number, default: 3.5 },
    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: {
      type: Date,
      default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
    cancelAtPeriodEnd: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const TenantSubscriptionModel =
  mongoose.models.TenantSubscription ||
  mongoose.model<ITenantSubscription>('TenantSubscription', TenantSubscriptionSchema);
