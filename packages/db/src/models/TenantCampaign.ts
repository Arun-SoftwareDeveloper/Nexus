import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantCampaign extends Document {
  tenantId: string;
  campaignId: string;
  name: string;
  type: 'DISCOUNT_PROMO' | 'FLASH_SALE' | 'EMAIL_BLAST' | 'SEASONAL_DROP';
  status: 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  discountCode?: string;
  discountPercentage?: number;
  startDate: Date;
  endDate: Date;
  targetAudience: string;
  budgetPaise?: number;
  attributedRevenuePaise: number;
  ordersCount: number;
  clicksCount: number;
  impressionsCount: number;
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  approvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TenantCampaignSchema = new Schema<ITenantCampaign>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['DISCOUNT_PROMO', 'FLASH_SALE', 'EMAIL_BLAST', 'SEASONAL_DROP'],
      default: 'DISCOUNT_PROMO',
    },
    status: {
      type: String,
      enum: ['DRAFT', 'SCHEDULED', 'ACTIVE', 'PAUSED', 'COMPLETED'],
      default: 'DRAFT',
      index: true,
    },
    discountCode: { type: String, uppercase: true, trim: true },
    discountPercentage: { type: Number },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    targetAudience: { type: String, default: 'All Registered Customers' },
    budgetPaise: { type: Number, default: 0 },
    attributedRevenuePaise: { type: Number, default: 0 },
    ordersCount: { type: Number, default: 0 },
    clicksCount: { type: Number, default: 0 },
    impressionsCount: { type: Number, default: 0 },
    approvalStatus: {
      type: String,
      enum: ['APPROVED', 'PENDING', 'REJECTED'],
      default: 'APPROVED',
    },
    approvedBy: { type: String },
  },
  { timestamps: true }
);

TenantCampaignSchema.index({ tenantId: 1, status: 1 });

export const TenantCampaignModel =
  mongoose.models.TenantCampaign ||
  mongoose.model<ITenantCampaign>('TenantCampaign', TenantCampaignSchema);
