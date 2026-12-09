import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantBrand extends Document {
  tenantId: string;
  brandId: string;
  name: string;
  slug: string;
  logoUrl?: string;
  description?: string;
  website?: string;
  isVerified: boolean;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TenantBrandSchema = new Schema<ITenantBrand>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    brandId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    logoUrl: { type: String },
    description: { type: String },
    website: { type: String },
    isVerified: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'APPROVED',
      index: true,
    },
    approvedBy: { type: String },
    approvedAt: { type: Date },
  },
  { timestamps: true }
);

TenantBrandSchema.index({ tenantId: 1, slug: 1 });

export const TenantBrandModel =
  mongoose.models.TenantBrand || mongoose.model<ITenantBrand>('TenantBrand', TenantBrandSchema);
