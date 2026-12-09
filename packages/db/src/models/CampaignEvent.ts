import mongoose, { Schema, Document } from 'mongoose';

export type CampaignEventType =
  | 'QUEUED'
  | 'SENT'
  | 'DELIVERED'
  | 'OPENED'
  | 'CLICKED'
  | 'CONVERTED'
  | 'BOUNCED'
  | 'FAILED'
  | 'UNSUBSCRIBED';

export interface ICampaignEvent extends Document {
  tenantId: string;
  campaignId: string;
  variantKey?: string;
  recipientEmail: string;
  channel: 'email' | 'sms' | 'push' | 'in_app';
  eventType: CampaignEventType;
  city?: string;
  state?: string;
  pinCode?: string;
  language?: string;
  deviceCategory?: 'mobile' | 'desktop' | 'tablet';
  metadata?: Record<string, any>;
  timestamp: Date;
}

const CampaignEventSchema = new Schema<ICampaignEvent>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, index: true },
    variantKey: { type: String, index: true },
    recipientEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    channel: { type: String, enum: ['email', 'sms', 'push', 'in_app'], default: 'email' },
    eventType: {
      type: String,
      enum: ['QUEUED', 'SENT', 'DELIVERED', 'OPENED', 'CLICKED', 'CONVERTED', 'BOUNCED', 'FAILED', 'UNSUBSCRIBED'],
      required: true,
      index: true,
    },
    city: { type: String, index: true },
    state: { type: String, index: true },
    pinCode: { type: String },
    language: { type: String },
    deviceCategory: { type: String, enum: ['mobile', 'desktop', 'tablet'], default: 'mobile' },
    metadata: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

CampaignEventSchema.index({ tenantId: 1, campaignId: 1, eventType: 1 });
CampaignEventSchema.index({ tenantId: 1, timestamp: -1 });

export const CampaignEventModel =
  mongoose.models.CampaignEvent ||
  mongoose.model<ICampaignEvent>('CampaignEvent', CampaignEventSchema);
