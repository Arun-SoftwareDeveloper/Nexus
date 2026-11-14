import mongoose, { Schema, Document } from 'mongoose';

export interface ICartItem {
  productId: mongoose.Types.ObjectId;
  variantId: string;
  sku: string;
  title: string;
  image: string;
  attributeCombination: Record<string, string>;
  quantity: number;
  price: number; // in paise
  compareAtPrice?: number;
  subtotal: number;
}

export interface ICart extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId?: string;
  items: ICartItem[];
  appliedCoupon?: {
    code: string;
    discountType: 'percentage' | 'flat' | 'free_shipping';
    discountAmount: number;
  };
  subtotal: number;
  discountAmount: number;
  shippingEstimate: number;
  taxAmount: number;
  total: number;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: String, required: true },
  sku: { type: String, required: true },
  title: { type: String, required: true },
  image: { type: String, required: true },
  attributeCombination: { type: Schema.Types.Mixed, required: true },
  quantity: { type: Number, required: true, min: 1, max: 10 },
  price: { type: Number, required: true },
  compareAtPrice: { type: Number },
  subtotal: { type: Number, required: true },
});

const CartSchema = new Schema<ICart>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true, sparse: true },
    sessionId: { type: String, index: true, sparse: true },
    items: [CartItemSchema],
    appliedCoupon: {
      code: { type: String },
      discountType: { type: String, enum: ['percentage', 'flat', 'free_shipping'] },
      discountAmount: { type: Number, default: 0 },
    },
    subtotal: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 },
    shippingEstimate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      index: { expires: 0 }, // MongoDB TTL auto-cleanup
    },
  },
  { timestamps: true }
);

export const CartModel = mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);
