import mongoose, { Schema, Document } from 'mongoose';

export interface ConsentRecordDocument extends Document {
  userId: string;
  channel: 'push' | 'email' | 'sms' | 'whatsapp';
  purpose: 'promotional' | 'cart_recovery' | 'order_updates';
  status: 'granted' | 'revoked';
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
}

const ConsentRecordSchema = new Schema<ConsentRecordDocument>(
  {
    userId: { type: String, required: true, index: true },
    channel: { type: String, enum: ['push', 'email', 'sms', 'whatsapp'], required: true },
    purpose: { type: String, enum: ['promotional', 'cart_recovery', 'order_updates'], required: true },
    status: { type: String, enum: ['granted', 'revoked'], required: true },
    ipAddress: { type: String },
    userAgent: { type: String },
    timestamp: { type: String, default: () => new Date().toISOString() },
  },
  {
    timestamps: true,
  }
);

ConsentRecordSchema.index({ userId: 1, channel: 1, timestamp: -1 });

export const ConsentRecordModel =
  mongoose.models.ConsentRecord ||
  mongoose.model<ConsentRecordDocument>('ConsentRecord', ConsentRecordSchema);
