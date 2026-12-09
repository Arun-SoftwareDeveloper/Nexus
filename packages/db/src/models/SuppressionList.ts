import mongoose, { Schema, Document } from 'mongoose';

export interface ISuppressionList extends Document {
  tenantId: string;
  channel: 'email' | 'sms' | 'push' | 'all';
  target: string; // email address or phone number
  reason: 'UNSUBSCRIBED' | 'HARD_BOUNCE' | 'SPAM_COMPLAINT' | 'ADMIN_BLOCKED' | 'INVALID_SYNTAX';
  campaignId?: string;
  notes?: string;
  suppressedAt: Date;
}

const SuppressionListSchema = new Schema<ISuppressionList>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    channel: { type: String, enum: ['email', 'sms', 'push', 'all'], default: 'all' },
    target: { type: String, required: true, lowercase: true, trim: true, index: true },
    reason: {
      type: String,
      enum: ['UNSUBSCRIBED', 'HARD_BOUNCE', 'SPAM_COMPLAINT', 'ADMIN_BLOCKED', 'INVALID_SYNTAX'],
      required: true,
      index: true,
    },
    campaignId: { type: String },
    notes: { type: String },
    suppressedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

SuppressionListSchema.index({ tenantId: 1, target: 1, channel: 1 }, { unique: true });

export const SuppressionListModel =
  mongoose.models.SuppressionList ||
  mongoose.model<ISuppressionList>('SuppressionList', SuppressionListSchema);
