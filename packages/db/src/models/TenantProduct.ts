import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantProductVariant {
  sku: string;
  barcode?: string;
  attributeCombination: Record<string, string>; // e.g. { Size: 'M', Color: 'Navy' }
  price: number; // in paise
  compareAtPrice?: number;
  costPrice?: number;
  stock: number;
  reservedStock: number;
  isAvailable: boolean;
  images?: string[];
}

export interface ITenantProduct extends Document {
  tenantId: string;
  brandId?: string;
  productId: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  category: string;
  categoryId?: string;
  tags: string[];
  images: Array<{
    url: string;
    altText?: string;
    sortOrder: number;
    isPrimary: boolean;
  }>;
  variants: ITenantProductVariant[];
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  publicationStatus: 'DRAFT' | 'PENDING_APPROVAL' | 'PUBLISHED' | 'REJECTED';
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  rejectionReason?: string;
  isMarketplaceListed: boolean;
  approvedBy?: string;
  approvedAt?: Date;
  submittedForApprovalAt?: Date;
  totalSold: number;
  averageRating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const TenantProductVariantSchema = new Schema<ITenantProductVariant>(
  {
    sku: { type: String, required: true },
    barcode: { type: String },
    attributeCombination: { type: Map, of: String, default: {} },
    price: { type: Number, required: true },
    compareAtPrice: { type: Number },
    costPrice: { type: Number },
    stock: { type: Number, required: true, default: 0 },
    reservedStock: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    images: [{ type: String }],
  },
  { _id: false }
);

const TenantProductSchema = new Schema<ITenantProduct>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    brandId: { type: String, index: true },
    productId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String },
    category: { type: String, required: true, index: true },
    categoryId: { type: String, index: true },
    tags: [{ type: String }],
    images: [
      {
        url: { type: String, required: true },
        altText: { type: String },
        sortOrder: { type: Number, default: 0 },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    variants: [TenantProductVariantSchema],
    status: {
      type: String,
      enum: ['DRAFT', 'ACTIVE', 'ARCHIVED'],
      default: 'ACTIVE',
      index: true,
    },
    publicationStatus: {
      type: String,
      enum: ['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'REJECTED'],
      default: 'PUBLISHED',
      index: true,
    },
    approvalStatus: {
      type: String,
      enum: ['APPROVED', 'PENDING', 'REJECTED'],
      default: 'APPROVED',
      index: true,
    },
    rejectionReason: { type: String },
    isMarketplaceListed: { type: Boolean, default: true, index: true },
    approvedBy: { type: String },
    approvedAt: { type: Date },
    submittedForApprovalAt: { type: Date },
    totalSold: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TenantProductSchema.index({ tenantId: 1, status: 1, publicationStatus: 1 });
TenantProductSchema.index({ tenantId: 1, 'variants.sku': 1 });

export const TenantProductModel =
  mongoose.models.TenantProduct ||
  mongoose.model<ITenantProduct>('TenantProduct', TenantProductSchema);
