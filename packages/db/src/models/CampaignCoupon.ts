import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignCoupon extends Document {
  tenantId: string;
  campaignId: string;
  couponCode: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  discountValue: number;
  minOrderPaise: number;
  maxDiscountPaise?: number;
  redemptionsCount: number;
  attributedRevenuePaise: number;
  startsAt: Date;
  expiresAt: Date;
  isActive: boolean;
}

const CampaignCouponSchema = new Schema<ICampaignCoupon>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, index: true },
    couponCode: { type: String, required: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ['PERCENTAGE', 'FIXED_AMOUNT'], default: 'PERCENTAGE' },
    discountValue: { type: Number, required: true },
    minOrderPaise: { type: Number, default: 0 },
    maxDiscountPaise: { type: Number },
    redemptionsCount: { type: Number, default: 0 },
    attributedRevenuePaise: { type: Number, default: 0 },
    startsAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CampaignCouponSchema.index({ tenantId: 1, couponCode: 1 });

export const CampaignCouponModel =
  mongoose.models.CampaignCoupon ||
  mongoose.model<ICampaignCoupon>('CampaignCoupon', CampaignCouponSchema);
