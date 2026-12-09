import mongoose, { Schema, Document, Model } from 'mongoose';
import { CommunicationChannel } from './OnboardingTrigger';

export interface IOnboardingPreference extends Document {
  scope: 'PLATFORM' | 'CUSTOMER';
  userId?: mongoose.Types.ObjectId;
  defaultChannel: CommunicationChannel;
  enabledChannels: CommunicationChannel[];
  emailProvider: {
    service: 'SMTP' | 'SENDGRID' | 'RESEND' | 'AWS_SES';
    senderEmail: string;
    senderName: string;
    isConfigured: boolean;
  };
  whatsappProvider: {
    provider: 'META_CLOUD_API' | 'TWILIO';
    phoneNumberId?: string;
    businessAccountId?: string;
    isConfigured: boolean;
  };
  frequencyLimitHours: number;
  allowAutomatedFollowups: boolean;
  preferredLanguage: string;
  marketingConsentGiven: boolean;
  walkthroughAutoStart: boolean;
  optedOutChannels: CommunicationChannel[];
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OnboardingPreferenceSchema = new Schema<IOnboardingPreference>(
  {
    scope: { type: String, enum: ['PLATFORM', 'CUSTOMER'], default: 'PLATFORM', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    defaultChannel: {
      type: String,
      enum: ['EMAIL', 'WHATSAPP', 'SMS', 'IN_APP', 'PUSH'],
      default: 'EMAIL',
    },
    enabledChannels: [
      {
        type: String,
        enum: ['EMAIL', 'WHATSAPP', 'SMS', 'IN_APP', 'PUSH'],
      },
    ],
    emailProvider: {
      service: { type: String, default: 'SMTP' },
      senderEmail: { type: String, default: 'welcome@nexusecommerce.com' },
      senderName: { type: String, default: 'Nexus Customer Onboarding' },
      isConfigured: { type: Boolean, default: true },
    },
    whatsappProvider: {
      provider: { type: String, default: 'META_CLOUD_API' },
      phoneNumberId: { type: String, default: 'phone_demo_9876' },
      businessAccountId: { type: String, default: 'waba_demo_1234' },
      isConfigured: { type: Boolean, default: true },
    },
    frequencyLimitHours: { type: Number, default: 24 },
    allowAutomatedFollowups: { type: Boolean, default: true },
    preferredLanguage: { type: String, default: 'en' },
    marketingConsentGiven: { type: Boolean, default: true },
    walkthroughAutoStart: { type: Boolean, default: true },
    optedOutChannels: [{ type: String }],
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const OnboardingPreferenceModel: Model<IOnboardingPreference> =
  mongoose.models.OnboardingPreference ||
  mongoose.model<IOnboardingPreference>('OnboardingPreference', OnboardingPreferenceSchema);
