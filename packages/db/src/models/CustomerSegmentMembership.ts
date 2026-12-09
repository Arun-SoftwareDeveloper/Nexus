import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerSegmentMembership extends Document {
  tenantId: string;
  segmentId: string;
  userId?: string;
  email: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  district?: string;
  pinCode?: string;
  preferredLanguage: string;
  preferredChannel: string;
  marketingConsent: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };
  isSuppressed: boolean;
  totalSpentPaise: number;
  ordersCount: number;
  lastPurchaseDate?: Date;
  calculatedAt: Date;
}

const CustomerSegmentMembershipSchema = new Schema<ICustomerSegmentMembership>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    segmentId: { type: String, required: true, index: true },
    userId: { type: String, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    phone: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    city: { type: String, index: true },
    state: { type: String, index: true },
    district: { type: String },
    pinCode: { type: String, index: true },
    preferredLanguage: { type: String, default: 'en', index: true },
    preferredChannel: { type: String, default: 'email' },
    marketingConsent: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      push: { type: Boolean, default: true },
    },
    isSuppressed: { type: Boolean, default: false, index: true },
    totalSpentPaise: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
    lastPurchaseDate: { type: Date },
    calculatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

CustomerSegmentMembershipSchema.index({ tenantId: 1, segmentId: 1, email: 1 }, { unique: true });
CustomerSegmentMembershipSchema.index({ tenantId: 1, city: 1, state: 1, pinCode: 1 });

export const CustomerSegmentMembershipModel =
  mongoose.models.CustomerSegmentMembership ||
  mongoose.model<ICustomerSegmentMembership>('CustomerSegmentMembership', CustomerSegmentMembershipSchema);
