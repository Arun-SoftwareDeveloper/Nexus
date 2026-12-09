import mongoose, { Schema, Document } from 'mongoose';

export interface IMarketingConsent extends Document {
  tenantId: string;
  userId?: string;
  email: string;
  phone?: string;
  channels: {
    email: boolean;
    sms: boolean;
    push: boolean;
    inApp: boolean;
  };
  consentedAt: Date;
  optOutAt?: Date;
  source: 'REGISTRATION' | 'CHECKOUT' | 'PROFILE_UPDATE' | 'POPUP' | 'IMPORT';
  ipAddress?: string;
}

const MarketingConsentSchema = new Schema<IMarketingConsent>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    userId: { type: String, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String },
    channels: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
    },
    consentedAt: { type: Date, default: Date.now },
    optOutAt: { type: Date },
    source: {
      type: String,
      enum: ['REGISTRATION', 'CHECKOUT', 'PROFILE_UPDATE', 'POPUP', 'IMPORT'],
      default: 'REGISTRATION',
    },
    ipAddress: { type: String },
  },
  { timestamps: true }
);

MarketingConsentSchema.index({ tenantId: 1, email: 1 }, { unique: true });

export const MarketingConsentModel =
  mongoose.models.MarketingConsent ||
  mongoose.model<IMarketingConsent>('MarketingConsent', MarketingConsentSchema);
