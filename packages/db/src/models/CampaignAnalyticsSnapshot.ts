import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignAnalyticsSnapshot extends Document {
  tenantId: string;
  campaignId?: string; // specific campaign or global tenant aggregate
  period: 'TODAY' | '7D' | '30D' | '90D' | 'ALL_TIME';
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  deliveryMetrics: {
    totalAudience: number;
    eligibleRecipients: number;
    excludedRecipients: number;
    sentCount: number;
    deliveredCount: number;
    deliveryRatePercent: number;
    failedCount: number;
    bouncedCount: number;
    suppressedCount: number;
    unsubscribedCount: number;
  };
  engagementMetrics: {
    opensCount: number;
    uniqueOpensCount: number;
    openRatePercent: number;
    clicksCount: number;
    uniqueClicksCount: number;
    clickThroughRatePercent: number;
    conversionsCount: number;
    conversionRatePercent: number;
  };
  revenueMetrics: {
    ordersCount: number;
    grossRevenuePaise: number;
    refundedRevenuePaise: number;
    netRevenuePaise: number;
    averageOrderValuePaise: number;
    couponRedemptionsCount: number;
  };
  cityBreakdown: Array<{
    city: string;
    state: string;
    sent: number;
    delivered: number;
    clicks: number;
    conversions: number;
    netRevenuePaise: number;
  }>;
  stateBreakdown: Array<{
    state: string;
    sent: number;
    delivered: number;
    clicks: number;
    conversions: number;
    netRevenuePaise: number;
  }>;
  channelBreakdown: Array<{
    channel: string;
    sent: number;
    delivered: number;
    clicks: number;
    conversions: number;
    netRevenuePaise: number;
  }>;
  languageBreakdown: Array<{
    language: string;
    sent: number;
    delivered: number;
    clicks: number;
    conversions: number;
    netRevenuePaise: number;
  }>;
  calculatedAt: Date;
}

const CampaignAnalyticsSnapshotSchema = new Schema<ICampaignAnalyticsSnapshot>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, index: true },
    period: {
      type: String,
      enum: ['TODAY', '7D', '30D', '90D', 'ALL_TIME'],
      default: '30D',
      index: true,
    },
    dateRange: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, required: true },
    },
    deliveryMetrics: {
      totalAudience: { type: Number, default: 0 },
      eligibleRecipients: { type: Number, default: 0 },
      excludedRecipients: { type: Number, default: 0 },
      sentCount: { type: Number, default: 0 },
      deliveredCount: { type: Number, default: 0 },
      deliveryRatePercent: { type: Number, default: 0 },
      failedCount: { type: Number, default: 0 },
      bouncedCount: { type: Number, default: 0 },
      suppressedCount: { type: Number, default: 0 },
      unsubscribedCount: { type: Number, default: 0 },
    },
    engagementMetrics: {
      opensCount: { type: Number, default: 0 },
      uniqueOpensCount: { type: Number, default: 0 },
      openRatePercent: { type: Number, default: 0 },
      clicksCount: { type: Number, default: 0 },
      uniqueClicksCount: { type: Number, default: 0 },
      clickThroughRatePercent: { type: Number, default: 0 },
      conversionsCount: { type: Number, default: 0 },
      conversionRatePercent: { type: Number, default: 0 },
    },
    revenueMetrics: {
      ordersCount: { type: Number, default: 0 },
      grossRevenuePaise: { type: Number, default: 0 },
      refundedRevenuePaise: { type: Number, default: 0 },
      netRevenuePaise: { type: Number, default: 0 },
      averageOrderValuePaise: { type: Number, default: 0 },
      couponRedemptionsCount: { type: Number, default: 0 },
    },
    cityBreakdown: [
      {
        city: { type: String },
        state: { type: String },
        sent: { type: Number, default: 0 },
        delivered: { type: Number, default: 0 },
        clicks: { type: Number, default: 0 },
        conversions: { type: Number, default: 0 },
        netRevenuePaise: { type: Number, default: 0 },
      },
    ],
    stateBreakdown: [
      {
        state: { type: String },
        sent: { type: Number, default: 0 },
        delivered: { type: Number, default: 0 },
        clicks: { type: Number, default: 0 },
        conversions: { type: Number, default: 0 },
        netRevenuePaise: { type: Number, default: 0 },
      },
    ],
    channelBreakdown: [
      {
        channel: { type: String },
        sent: { type: Number, default: 0 },
        delivered: { type: Number, default: 0 },
        clicks: { type: Number, default: 0 },
        conversions: { type: Number, default: 0 },
        netRevenuePaise: { type: Number, default: 0 },
      },
    ],
    languageBreakdown: [
      {
        language: { type: String },
        sent: { type: Number, default: 0 },
        delivered: { type: Number, default: 0 },
        clicks: { type: Number, default: 0 },
        conversions: { type: Number, default: 0 },
        netRevenuePaise: { type: Number, default: 0 },
      },
    ],
    calculatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CampaignAnalyticsSnapshotSchema.index({ tenantId: 1, period: 1, calculatedAt: -1 });

export const CampaignAnalyticsSnapshotModel =
  mongoose.models.CampaignAnalyticsSnapshot ||
  mongoose.model<ICampaignAnalyticsSnapshot>('CampaignAnalyticsSnapshot', CampaignAnalyticsSnapshotSchema);
