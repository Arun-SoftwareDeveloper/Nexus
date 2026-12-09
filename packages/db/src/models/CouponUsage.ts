import mongoose, { Schema, Document } from 'mongoose';

export interface ICouponUsage extends Document {
  userId: mongoose.Types.ObjectId;
  couponCode: string;
  orderId?: mongoose.Types.ObjectId;
  discountAmount: number;
  usedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CouponUsageSchema = new Schema<ICouponUsage>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    couponCode: { type: String, required: true, uppercase: true, trim: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    discountAmount: { type: Number, required: true, default: 0 },
    usedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CouponUsageSchema.index({ userId: 1, couponCode: 1 });
CouponUsageSchema.index({ couponCode: 1, usedAt: -1 });

export const CouponUsageModel =
  mongoose.models.CouponUsage || mongoose.model<ICouponUsage>('CouponUsage', CouponUsageSchema);
