import mongoose, { Schema, Document } from 'mongoose';

export interface ISegmentRule {
  field: string;
  operator:
    | 'equals'
    | 'not_equals'
    | 'greater_than'
    | 'less_than'
    | 'greater_equal'
    | 'less_equal'
    | 'contains'
    | 'not_contains'
    | 'in'
    | 'not_in'
    | 'exists'
    | 'not_exists';
  value: any;
  valueType?: 'string' | 'number' | 'boolean' | 'array' | 'date';
}

export interface ISegmentRuleGroup {
  conjunction: 'AND' | 'OR';
  isNegated?: boolean;
  rules: ISegmentRule[];
}

export interface ICustomerSegment extends Document {
  tenantId: string;
  segmentId: string;
  name: string;
  description?: string;
  isDynamic: boolean;
  matchType: 'ALL' | 'ANY';
  rules: ISegmentRule[];
  ruleGroups: ISegmentRuleGroup[];
  geographicFilters: {
    country?: string;
    states?: string[];
    districts?: string[];
    cities?: string[];
    pinCodes?: string[];
    deliveryZones?: string[];
  };
  profileFilters: {
    customerType?: 'ALL' | 'NEW' | 'RETURNING' | 'REGISTERED' | 'EMAIL_VERIFIED';
    preferredLanguages?: string[];
    preferredCurrencies?: string[];
    marketingConsentOnly: boolean;
    channelPreference?: 'email' | 'push' | 'sms' | 'any';
  };
  purchaseFilters: {
    minOrders?: number;
    maxOrders?: number;
    minSpendPaise?: number;
    maxSpendPaise?: number;
    minAovPaise?: number;
    daysSinceLastPurchaseMin?: number;
    daysSinceLastPurchaseMax?: number;
    purchasedCategories?: string[];
    purchasedBrands?: string[];
  };
  engagementFilters: {
    excludeSuppressed: boolean;
    excludeUnsubscribed: boolean;
    minEmailOpens?: number;
    minEmailClicks?: number;
  };
  memberCount: number;
  audiencePreview: {
    totalEligible: number;
    excludedCount: number;
    cityBreakdown: Array<{ city: string; state: string; count: number }>;
    valueDistribution: {
      highValueCount: number;
      midValueCount: number;
      lowValueCount: number;
    };
    categoryAffinity: Array<{ category: string; count: number }>;
  };
  status: 'ACTIVE' | 'ARCHIVED';
  lastCalculatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SegmentRuleSchema = new Schema(
  {
    field: { type: String, required: true },
    operator: {
      type: String,
      enum: [
        'equals',
        'not_equals',
        'greater_than',
        'less_than',
        'greater_equal',
        'less_equal',
        'contains',
        'not_contains',
        'in',
        'not_in',
        'exists',
        'not_exists',
      ],
      required: true,
    },
    value: { type: Schema.Types.Mixed, required: true },
    valueType: { type: String, default: 'string' },
  },
  { _id: false }
);

const SegmentRuleGroupSchema = new Schema(
  {
    conjunction: { type: String, enum: ['AND', 'OR'], default: 'AND' },
    isNegated: { type: Boolean, default: false },
    rules: [SegmentRuleSchema],
  },
  { _id: false }
);

const CustomerSegmentSchema = new Schema<ICustomerSegment>(
  {
    tenantId: { type: String, default: 'nexus', lowercase: true, trim: true, index: true },
    segmentId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    isDynamic: { type: Boolean, default: true },
    matchType: { type: String, enum: ['ALL', 'ANY'], default: 'ALL' },
    rules: [SegmentRuleSchema],
    ruleGroups: [SegmentRuleGroupSchema],
    geographicFilters: {
      country: { type: String, default: 'India' },
      states: [{ type: String }],
      districts: [{ type: String }],
      cities: [{ type: String }],
      pinCodes: [{ type: String }],
      deliveryZones: [{ type: String }],
    },
    profileFilters: {
      customerType: { type: String, default: 'ALL' },
      preferredLanguages: [{ type: String }],
      preferredCurrencies: [{ type: String }],
      marketingConsentOnly: { type: Boolean, default: true },
      channelPreference: { type: String, default: 'any' },
    },
    purchaseFilters: {
      minOrders: { type: Number },
      maxOrders: { type: Number },
      minSpendPaise: { type: Number },
      maxSpendPaise: { type: Number },
      minAovPaise: { type: Number },
      daysSinceLastPurchaseMin: { type: Number },
      daysSinceLastPurchaseMax: { type: Number },
      purchasedCategories: [{ type: String }],
      purchasedBrands: [{ type: String }],
    },
    engagementFilters: {
      excludeSuppressed: { type: Boolean, default: true },
      excludeUnsubscribed: { type: Boolean, default: true },
      minEmailOpens: { type: Number },
      minEmailClicks: { type: Number },
    },
    memberCount: { type: Number, default: 0, index: true },
    audiencePreview: {
      totalEligible: { type: Number, default: 0 },
      excludedCount: { type: Number, default: 0 },
      cityBreakdown: [
        {
          city: { type: String },
          state: { type: String },
          count: { type: Number },
        },
      ],
      valueDistribution: {
        highValueCount: { type: Number, default: 0 },
        midValueCount: { type: Number, default: 0 },
        lowValueCount: { type: Number, default: 0 },
      },
      categoryAffinity: [
        {
          category: { type: String },
          count: { type: Number },
        },
      ],
    },
    status: { type: String, enum: ['ACTIVE', 'ARCHIVED'], default: 'ACTIVE', index: true },
    lastCalculatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CustomerSegmentSchema.index({ tenantId: 1, name: 1 }, { unique: true });
CustomerSegmentSchema.index({ tenantId: 1, status: 1 });

export const CustomerSegmentModel =
  mongoose.models.CustomerSegment ||
  mongoose.model<ICustomerSegment>('CustomerSegment', CustomerSegmentSchema);
