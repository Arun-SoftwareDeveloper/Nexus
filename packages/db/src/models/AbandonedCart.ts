import mongoose, { Schema, Document } from 'mongoose';
import { AbandonedCartRecord } from '@nexus/types';

export interface AbandonedCartDocument extends Omit<AbandonedCartRecord, 'id'>, Document {}

const AbandonedCartSchema = new Schema<AbandonedCartDocument>(
  {
    cartId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, index: true },
    customerEmail: { type: String },
    customerPhone: { type: String },
    itemsCount: { type: Number, default: 0 },
    totalValuePaise: { type: Number, default: 0 },
    recoveryStage: { type: Number, default: 0 }, // 0=None, 1=5m, 2=30m, 3=24h, 4=48h, 5=72h
    isRecovered: { type: Boolean, default: false, index: true },
    recoveredAt: { type: String },
    recoveredOrderId: { type: String },
    lastReminderSentAt: { type: String },
    abandonedAt: { type: String, required: true, index: true },
  },
  {
    timestamps: true,
  }
);

AbandonedCartSchema.index({ userId: 1, isRecovered: 1 });

export const AbandonedCartModel =
  mongoose.models.AbandonedCart ||
  mongoose.model<AbandonedCartDocument>('AbandonedCart', AbandonedCartSchema);
