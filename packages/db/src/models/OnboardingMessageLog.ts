import mongoose, { Schema, Document, Model } from 'mongoose';
import { CommunicationChannel, OnboardingTriggerEvent } from './OnboardingTrigger';

export type OnboardingMessageStatus = 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'SKIPPED_OPT_OUT';

export interface IOnboardingMessageLog extends Document {
  triggerId?: mongoose.Types.ObjectId;
  triggerEvent: OnboardingTriggerEvent;
  channel: CommunicationChannel;
  recipientId?: mongoose.Types.ObjectId;
  recipientEmail?: string;
  recipientPhone?: string;
  recipientName?: string;
  subject: string;
  renderedBody: string;
  status: OnboardingMessageStatus;
  retryCount: number;
  maxRetries: number;
  errorMessage?: string;
  deliveredAt?: Date;
  readAt?: Date;
  idempotencyKey: string;
  sentAt?: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const OnboardingMessageLogSchema = new Schema<IOnboardingMessageLog>(
  {
    triggerId: { type: Schema.Types.ObjectId, ref: 'OnboardingTrigger' },
    triggerEvent: { type: String, required: true, index: true },
    channel: {
      type: String,
      enum: ['EMAIL', 'WHATSAPP', 'SMS', 'IN_APP', 'PUSH'],
      required: true,
      index: true,
    },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    recipientEmail: { type: String, trim: true },
    recipientPhone: { type: String, trim: true },
    recipientName: { type: String, trim: true },
    subject: { type: String, required: true },
    renderedBody: { type: String, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'SKIPPED_OPT_OUT'],
      default: 'PENDING',
      index: true,
    },
    retryCount: { type: Number, default: 0 },
    maxRetries: { type: Number, default: 3 },
    errorMessage: { type: String },
    deliveredAt: { type: Date },
    readAt: { type: Date },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    sentAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const OnboardingMessageLogModel: Model<IOnboardingMessageLog> =
  mongoose.models.OnboardingMessageLog ||
  mongoose.model<IOnboardingMessageLog>('OnboardingMessageLog', OnboardingMessageLogSchema);
