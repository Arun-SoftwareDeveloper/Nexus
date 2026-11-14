import mongoose, { Schema, Document } from 'mongoose';
import { CustomerSegmentRecord } from '@nexus/types';

export interface CustomerSegmentDocument extends Omit<CustomerSegmentRecord, 'id'>, Document {}

const SegmentRuleSchema = new Schema(
  {
    field: {
      type: String,
      enum: ['totalSpend', 'ordersCount', 'lastOrderDays', 'categoryInterest', 'cartAbandoned', 'membershipTier', 'location'],
      required: true,
    },
    operator: {
      type: String,
      enum: ['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'in'],
      required: true,
    },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const CustomerSegmentSchema = new Schema<CustomerSegmentDocument>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    isDynamic: { type: Boolean, default: true },
    matchType: { type: String, enum: ['ALL', 'ANY'], default: 'ALL' },
    rules: [SegmentRuleSchema],
    memberCount: { type: Number, default: 0 },
    lastCalculatedAt: { type: String, default: () => new Date().toISOString() },
  },
  {
    timestamps: true,
  }
);

export const CustomerSegmentModel =
  mongoose.models.CustomerSegment ||
  mongoose.model<CustomerSegmentDocument>('CustomerSegment', CustomerSegmentSchema);
