import mongoose, { Schema, Document } from 'mongoose';
import { ProductStatus } from '@nexus/types';

export interface IProductVariant {
  sku: string;
  attributeCombination: Record<string, string>;
  price: number; // in paise
  compareAtPrice?: number;
  costPrice?: number;
  stock: number;
  reservedStock: number;
  weight?: number;
  images?: string[];
  isAvailable: boolean;
  barcode?: string;
}

export interface IProduct extends Document {
  sku?: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description: string;
  status: ProductStatus;
  categoryId: mongoose.Types.ObjectId;
  subcategory?: {
    name: string;
    slug: string;
  };
  tags: string[];
  images: Array<{
    url: string;
    altText?: string;
    sortOrder: number;
    isPrimary: boolean;
  }>;
  variants: IProductVariant[];
  attributes: Array<{ name: string; values: string[] }>;
  specifications?: Record<string, string>;
  price?: number; // base selling price in paise
  compareAtPrice?: number; // verified MRP in paise
  discountPercent?: number;
  stock?: number; // aggregate stock across variants
  regionalPricing?: Array<{
    region: string;
    price: number; // in paise
    currency: string;
  }>;
  sourceReference?: {
    source: string;
    sourceProductId: string;
    gtin?: string;
    batchId?: string;
    importedAt: Date;
  };
  seoTitle?: string;
  seoDescription?: string;
  isFeatured: boolean;
  isAvailable: boolean;
  averageRating: number;
  reviewCount: number;
  totalSold: number;
  weight?: number;
  hsn?: string;
  gstRate: 5 | 12 | 18 | 28;
  brand: string;
  tenantId?: string;
  brandId?: string;
  approvalStatus?: 'approved' | 'pending' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema = new Schema<IProductVariant>({
  sku: { type: String, required: true, uppercase: true, trim: true },
  attributeCombination: { type: Schema.Types.Mixed, required: true },
  price: { type: Number, required: true }, // in paise
  compareAtPrice: { type: Number },
  costPrice: { type: Number },
  stock: { type: Number, required: true, default: 0, min: 0 },
  reservedStock: { type: Number, default: 0, min: 0 },
  weight: { type: Number },
  images: [{ type: String }],
  isAvailable: { type: Boolean, default: true },
  barcode: { type: String },
});

const ProductSchema = new Schema<IProduct>(
  {
    sku: { type: String, trim: true, uppercase: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    shortDescription: { type: String },
    description: { type: String, required: true },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft', index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    subcategory: {
      name: { type: String },
      slug: { type: String, index: true },
    },
    tags: [{ type: String, index: true }],
    images: [
      {
        url: { type: String, required: true },
        altText: { type: String },
        sortOrder: { type: Number, default: 0 },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    variants: [ProductVariantSchema],
    attributes: [
      {
        name: { type: String, required: true },
        values: [{ type: String, required: true }],
      },
    ],
    specifications: { type: Schema.Types.Mixed },
    price: { type: Number, index: true }, // base selling price in paise
    compareAtPrice: { type: Number }, // verified MRP in paise
    discountPercent: { type: Number, default: 0, index: true },
    stock: { type: Number, default: 0, min: 0, index: true },
    regionalPricing: [
      {
        region: { type: String, required: true },
        price: { type: Number, required: true },
        currency: { type: String, default: 'INR' },
      },
    ],
    sourceReference: {
      source: { type: String, default: 'AUTHORIZED_DISTRIBUTOR_FEED', index: true },
      sourceProductId: { type: String, index: true },
      gtin: { type: String, index: true },
      batchId: { type: String, index: true },
      importedAt: { type: Date, default: Date.now },
    },
    seoTitle: { type: String },
    seoDescription: { type: String },
    isFeatured: { type: Boolean, default: false, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5, index: true },
    reviewCount: { type: Number, default: 0, index: true },
    totalSold: { type: Number, default: 0, index: true },
    weight: { type: Number },
    hsn: { type: String },
    gstRate: { type: Number, enum: [5, 12, 18, 28], default: 12 },
    brand: { type: String, default: 'NEXUS', index: true },
    tenantId: { type: String, default: 'nexus', index: true },
    brandId: { type: String, index: true },
    approvalStatus: {
      type: String,
      enum: ['approved', 'pending', 'rejected'],
      default: 'approved',
      index: true,
    },
  },
  { timestamps: true }
);

// High-performance compound indexes for multi-faceted discovery across 20,000+ products
ProductSchema.index({ title: 'text', description: 'text', tags: 'text', brand: 'text' });
ProductSchema.index({ status: 1, isAvailable: 1, price: 1 });
ProductSchema.index({ status: 1, categoryId: 1, isAvailable: 1, price: 1 });
ProductSchema.index({ status: 1, brand: 1, price: 1 });
ProductSchema.index({ status: 1, 'subcategory.slug': 1, price: 1 });
ProductSchema.index({ status: 1, averageRating: -1, reviewCount: -1 });
ProductSchema.index({ status: 1, totalSold: -1 });
ProductSchema.index({ status: 1, createdAt: -1 });
ProductSchema.index({ tenantId: 1, status: 1 });
ProductSchema.index({ 'variants.sku': 1 });
ProductSchema.index({ 'sourceReference.sourceProductId': 1, 'sourceReference.source': 1 });

export const ProductModel =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
