import mongoose, { Schema, Document } from 'mongoose';

export interface IProductBundle extends Document {
  title: string;
  slug: string;
  description: string;
  productIds: mongoose.Types.ObjectId[];
  discountPercentage: number;
  bannerImage?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductBundleSchema = new Schema<IProductBundle>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    productIds: [{ type: Schema.Types.ObjectId, ref: 'Product', required: true }],
    discountPercentage: { type: Number, default: 15, min: 1, max: 80 },
    bannerImage: { type: String },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const ProductBundleModel =
  mongoose.models.ProductBundle ||
  mongoose.model<IProductBundle>('ProductBundle', ProductBundleSchema);
