import mongoose, { Schema, Document, Model } from 'mongoose';

export type OnboardingTriggerEvent =
  | 'NEW_CUSTOMER_REGISTRATION'
  | 'FIRST_LOGIN'
  | 'FIRST_PRODUCT_VIEW'
  | 'FIRST_CART_ADD'
  | 'CHECKOUT_START'
  | 'FIRST_ORDER_SUCCESS'
  | 'CUSTOMER_INACTIVE_PERIOD'
  | 'NEW_ADMIN_CREATED'
  | 'NEW_STAFF_ADDED'
  | 'NEW_FEATURE_RELEASE';

export type CommunicationChannel = 'EMAIL' | 'WHATSAPP' | 'SMS' | 'IN_APP' | 'PUSH';

export interface IOnboardingTrigger extends Document {
  name: string;
  event: OnboardingTriggerEvent;
  description: string;
  channel: CommunicationChannel;
  templateSubject: string;
  templateBody: string;
  tutorialId?: mongoose.Types.ObjectId;
  delayMinutes: number;
  retryLimit: number;
  isActive: boolean;
  targetAudience: 'CUSTOMER' | 'CLIENT_ADMIN' | 'STAFF';
  executionCount: number;
  successCount: number;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const OnboardingTriggerSchema = new Schema<IOnboardingTrigger>(
  {
    name: { type: String, required: true, trim: true },
    event: {
      type: String,
      enum: [
        'NEW_CUSTOMER_REGISTRATION',
        'FIRST_LOGIN',
        'FIRST_PRODUCT_VIEW',
        'FIRST_CART_ADD',
        'CHECKOUT_START',
        'FIRST_ORDER_SUCCESS',
        'CUSTOMER_INACTIVE_PERIOD',
        'NEW_ADMIN_CREATED',
        'NEW_STAFF_ADDED',
        'NEW_FEATURE_RELEASE',
      ],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    channel: {
      type: String,
      enum: ['EMAIL', 'WHATSAPP', 'SMS', 'IN_APP', 'PUSH'],
      default: 'EMAIL',
      index: true,
    },
    templateSubject: { type: String, required: true },
    templateBody: { type: String, required: true },
    tutorialId: { type: Schema.Types.ObjectId, ref: 'OnboardingTutorial' },
    delayMinutes: { type: Number, default: 0 },
    retryLimit: { type: Number, default: 3 },
    isActive: { type: Boolean, default: true, index: true },
    targetAudience: {
      type: String,
      enum: ['CUSTOMER', 'CLIENT_ADMIN', 'STAFF'],
      default: 'CUSTOMER',
    },
    executionCount: { type: Number, default: 0 },
    successCount: { type: Number, default: 0 },
    failureCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const OnboardingTriggerModel: Model<IOnboardingTrigger> =
  mongoose.models.OnboardingTrigger ||
  mongoose.model<IOnboardingTrigger>('OnboardingTrigger', OnboardingTriggerSchema);
