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
  title: string;
  slug: string;
  shortDescription?: string;
  description: string;
  status: ProductStatus;
  categoryId: mongoose.Types.ObjectId;
  tags: string[];
  images: Array<{
    url: string;
    altText?: string;
    sortOrder: number;
    isPrimary: boolean;
  }>;
  variants: IProductVariant[];
  attributes: Array<{ name: string; values: string[] }>;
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
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    shortDescription: { type: String },
    description: { type: String, required: true },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft', index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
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
    seoTitle: { type: String },
    seoDescription: { type: String },
    isFeatured: { type: Boolean, default: false, index: true },
    isAvailable: { type: Boolean, default: true, index: true },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    totalSold: { type: Number, default: 0 },
    weight: { type: Number },
    hsn: { type: String },
    gstRate: { type: Number, enum: [5, 12, 18, 28], default: 12 },
    brand: { type: String, default: 'NEXUS' },
  },
  { timestamps: true }
);

// Indexes for faceted browsing and search
ProductSchema.index({ title: 'text', description: 'text', tags: 'text' });
ProductSchema.index({ status: 1, categoryId: 1, isAvailable: 1, createdAt: -1 });

export const ProductModel =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
