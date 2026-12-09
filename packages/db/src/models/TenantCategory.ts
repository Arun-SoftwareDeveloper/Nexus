import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantCategory extends Document {
  tenantId: string;
  categoryId: string;
  name: string;
  slug: string;
  description?: string;
  parentCategoryId?: string;
  isPlatformShared: boolean;
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const TenantCategorySchema = new Schema<ITenantCategory>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    categoryId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String },
    parentCategoryId: { type: String },
    isPlatformShared: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ['APPROVED', 'PENDING', 'REJECTED'],
      default: 'APPROVED',
    },
    productCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TenantCategorySchema.index({ tenantId: 1, slug: 1 });

export const TenantCategoryModel =
  mongoose.models.TenantCategory ||
  mongoose.model<ITenantCategory>('TenantCategory', TenantCategorySchema);
