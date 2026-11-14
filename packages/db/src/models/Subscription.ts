import mongoose, { Schema, Document } from 'mongoose';

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  variantId: string;
  sku: string;
  quantity: number;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly';
  status: 'active' | 'paused' | 'cancelled';
  nextBillingDate: Date;
  discountPercentage: number;
  shippingAddress: any;
  paymentMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: String, required: true },
    sku: { type: String, required: true },
    quantity: { type: Number, default: 1, min: 1 },
    frequency: {
      type: String,
      enum: ['weekly', 'biweekly', 'monthly', 'quarterly'],
      default: 'monthly',
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'cancelled'],
      default: 'active',
      index: true,
    },
    nextBillingDate: { type: Date, required: true },
    discountPercentage: { type: Number, default: 10 },
    shippingAddress: { type: Schema.Types.Mixed, required: true },
    paymentMethod: { type: String, default: 'razorpay' },
  },
  { timestamps: true }
);

export const SubscriptionModel =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
