import mongoose, { Schema, Document } from 'mongoose';
import { CampaignRecord, CampaignObjective, CampaignType, CampaignStatus } from '@nexus/types';

export interface CampaignDocument extends Omit<CampaignRecord, 'id'>, Document {
  tenantId?: string;
  regionalTargeting?: {
    country?: string;
    states?: string[];
    districts?: string[];
    cities?: string[];
    pinCodes?: string[];
    deliveryZones?: string[];
  };
  languageVariants?: Array<{
    language: string;
    subject: string;
    body: string;
    deepLink?: string;
  }>;
  isAbTest?: boolean;
  variants?: Array<{
    variantKey: string;
    subject?: string;
    body: string;
    weightPercent: number;
    sentCount: number;
    openedCount: number;
    clickedCount: number;
    convertedCount: number;
    revenuePaise: number;
  }>;
}

const CampaignSchema = new Schema<CampaignDocument>(
  {
    tenantId: { type: String, default: 'nexus', lowercase: true, trim: true, index: true },
    name: { type: String, required: true },
    description: { type: String },
    objective: {
      type: String,
      enum: [
        'cart_recovery',
        'flash_sale',
        'vip_invitation',
        'seasonal_lookbook',
        're_engagement',
        'welcome_series',
        'regional_promo',
        'festival_drop',
        'product_launch',
      ],
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['manual', 'scheduled', 'triggered'],
      default: 'manual',
    },
    channels: [{ type: String, enum: ['push', 'email', 'sms', 'whatsapp', 'in_app'] }],
    targetSegmentId: { type: String, index: true },
    targetAudienceEstimate: { type: Number, default: 0 },
    regionalTargeting: {
      country: { type: String, default: 'India' },
      states: [{ type: String }],
      districts: [{ type: String }],
      cities: [{ type: String }],
      pinCodes: [{ type: String }],
      deliveryZones: [{ type: String }],
    },
    content: {
      subject: { type: String },
      pushTitle: { type: String },
      body: { type: String, required: true },
      smsBody: { type: String },
      whatsappTemplate: { type: String },
      deepLink: { type: String },
      couponCode: { type: String },
      variables: { type: Map, of: String },
    },
    languageVariants: [
      {
        language: { type: String, required: true },
        subject: { type: String },
        body: { type: String, required: true },
        deepLink: { type: String },
      },
    ],
    isAbTest: { type: Boolean, default: false },
    variants: [
      {
        variantKey: { type: String, required: true },
        subject: { type: String },
        body: { type: String, required: true },
        weightPercent: { type: Number, default: 50 },
        sentCount: { type: Number, default: 0 },
        openedCount: { type: Number, default: 0 },
        clickedCount: { type: Number, default: 0 },
        convertedCount: { type: Number, default: 0 },
        revenuePaise: { type: Number, default: 0 },
      },
    ],
    scheduledAt: { type: String },
    status: {
      type: String,
      enum: [
        'draft',
        'scheduled',
        'pending_approval',
        'approved',
        'running',
        'paused',
        'completed',
        'cancelled',
        'failed',
      ],
      default: 'draft',
      index: true,
    },
    stats: {
      totalTargeted: { type: Number, default: 0 },
      sentCount: { type: Number, default: 0 },
      deliveredCount: { type: Number, default: 0 },
      openedCount: { type: Number, default: 0 },
      clickedCount: { type: Number, default: 0 },
      convertedCount: { type: Number, default: 0 },
      failedCount: { type: Number, default: 0 },
      bouncedCount: { type: Number, default: 0 },
      unsubscribedCount: { type: Number, default: 0 },
      recoveredRevenuePaise: { type: Number, default: 0 },
    },
    approvedBy: { type: String },
  },
  {
    timestamps: true,
  }
);

CampaignSchema.index({ tenantId: 1, status: 1, scheduledAt: 1 });

export const CampaignModel =
  mongoose.models.Campaign || mongoose.model<CampaignDocument>('Campaign', CampaignSchema);
