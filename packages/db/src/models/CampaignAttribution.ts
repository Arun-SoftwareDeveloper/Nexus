import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignAttribution extends Document {
  tenantId: string;
  campaignId: string;
  variantKey?: string;
  orderId: string;
  orderNumber: string;
  customerEmail: string;
  orderAmountPaise: number;
  refundAmountPaise: number;
  netAmountPaise: number;
  attributionModel: 'LAST_TOUCH' | 'FIRST_TOUCH';
  attributionWindowDays: number;
  channel: string;
  city?: string;
  state?: string;
  couponCode?: string;
  convertedAt: Date;
}

const CampaignAttributionSchema = new Schema<ICampaignAttribution>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, index: true },
    variantKey: { type: String },
    orderId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true },
    customerEmail: { type: String, required: true, index: true },
    orderAmountPaise: { type: Number, required: true },
    refundAmountPaise: { type: Number, default: 0 },
    netAmountPaise: { type: Number, required: true },
    attributionModel: { type: String, enum: ['LAST_TOUCH', 'FIRST_TOUCH'], default: 'LAST_TOUCH' },
    attributionWindowDays: { type: Number, default: 7 },
    channel: { type: String, default: 'email' },
    city: { type: String, index: true },
    state: { type: String, index: true },
    couponCode: { type: String },
    convertedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

CampaignAttributionSchema.index({ tenantId: 1, campaignId: 1, convertedAt: -1 });

export const CampaignAttributionModel =
  mongoose.models.CampaignAttribution ||
  mongoose.model<ICampaignAttribution>('CampaignAttribution', CampaignAttributionSchema);
