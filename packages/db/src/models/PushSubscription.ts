import mongoose, { Schema, Document } from 'mongoose';
import { PushSubscriptionRecord } from '@nexus/types';

export interface PushSubscriptionDocument extends Omit<PushSubscriptionRecord, 'id'>, Document {}

const PushSubscriptionSchema = new Schema<PushSubscriptionDocument>(
  {
    userId: { type: String, required: true, index: true },
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    userAgent: { type: String },
    deviceType: { type: String, enum: ['desktop', 'mobile', 'tablet'], default: 'desktop' },
    active: { type: Boolean, default: true, index: true },
  },
  {
    timestamps: true,
  }
);

PushSubscriptionSchema.index({ userId: 1, active: 1 });

export const PushSubscriptionModel =
  mongoose.models.PushSubscription ||
  mongoose.model<PushSubscriptionDocument>('PushSubscription', PushSubscriptionSchema);
