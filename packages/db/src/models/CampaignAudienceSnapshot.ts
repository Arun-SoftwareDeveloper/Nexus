import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignRecipient {
  userId?: string;
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  preferredLanguage: string;
  channel: 'email' | 'sms' | 'push' | 'in_app';
  variantKey?: string;
  isSuppressed: boolean;
}

export interface ICampaignAudienceSnapshot extends Document {
  tenantId: string;
  campaignId: string;
  segmentId?: string;
  totalEligible: number;
  totalSuppressed: number;
  recipients: ICampaignRecipient[];
  snapshotAt: Date;
}

const CampaignRecipientSchema = new Schema<ICampaignRecipient>(
  {
    userId: { type: String },
    email: { type: String, required: true },
    phone: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    city: { type: String },
    state: { type: String },
    pinCode: { type: String },
    preferredLanguage: { type: String, default: 'en' },
    channel: { type: String, default: 'email' },
    variantKey: { type: String },
    isSuppressed: { type: Boolean, default: false },
  },
  { _id: false }
);

const CampaignAudienceSnapshotSchema = new Schema<ICampaignAudienceSnapshot>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, unique: true, index: true },
    segmentId: { type: String, index: true },
    totalEligible: { type: Number, required: true, default: 0 },
    totalSuppressed: { type: Number, required: true, default: 0 },
    recipients: [CampaignRecipientSchema],
    snapshotAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

export const CampaignAudienceSnapshotModel =
  mongoose.models.CampaignAudienceSnapshot ||
  mongoose.model<ICampaignAudienceSnapshot>('CampaignAudienceSnapshot', CampaignAudienceSnapshotSchema);
