import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignVariant extends Document {
  tenantId: string;
  campaignId: string;
  variantKey: string; // e.g. 'A', 'B', 'C'
  name: string;
  subject?: string;
  headline?: string;
  body: string;
  ctaText?: string;
  deepLink?: string;
  language: string; // e.g. 'en', 'ta', 'hi'
  couponCode?: string;
  weightPercent: number; // e.g. 50 (for 50/50 split)
  stats: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    converted: number;
    revenuePaise: number;
    bounceCount: number;
  };
  confidenceScore?: number; // e.g. 95.4 (%)
  isWinner?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CampaignVariantSchema = new Schema<ICampaignVariant>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, index: true },
    variantKey: { type: String, required: true },
    name: { type: String, required: true },
    subject: { type: String },
    headline: { type: String },
    body: { type: String, required: true },
    ctaText: { type: String },
    deepLink: { type: String },
    language: { type: String, default: 'en' },
    couponCode: { type: String },
    weightPercent: { type: Number, default: 50 },
    stats: {
      sent: { type: Number, default: 0 },
      delivered: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      clicked: { type: Number, default: 0 },
      converted: { type: Number, default: 0 },
      revenuePaise: { type: Number, default: 0 },
      bounceCount: { type: Number, default: 0 },
    },
    confidenceScore: { type: Number },
    isWinner: { type: Boolean, default: false },
  },
  { timestamps: true }
);

CampaignVariantSchema.index({ tenantId: 1, campaignId: 1, variantKey: 1 }, { unique: true });

export const CampaignVariantModel =
  mongoose.models.CampaignVariant ||
  mongoose.model<ICampaignVariant>('CampaignVariant', CampaignVariantSchema);
