import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerProductInterest extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  productId: mongoose.Types.ObjectId;
  category?: string;
  viewCount: number;
  timeSpentSeconds: number;
  addedToCart: boolean;
  addedToWishlist: boolean;
  purchased: boolean;
  lastInteractedAt: Date;
  affinityScore: number;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerProductInterestSchema = new Schema<ICustomerProductInterest>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: String, required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    category: { type: String, index: true },
    viewCount: { type: Number, default: 1 },
    timeSpentSeconds: { type: Number, default: 0 },
    addedToCart: { type: Boolean, default: false },
    addedToWishlist: { type: Boolean, default: false },
    purchased: { type: Boolean, default: false },
    lastInteractedAt: { type: Date, default: Date.now, index: true },
    affinityScore: { type: Number, default: 1 },
  },
  { timestamps: true }
);

CustomerProductInterestSchema.index({ userId: 1, productId: 1 }, { unique: true, sparse: true });
CustomerProductInterestSchema.index({ sessionId: 1, productId: 1 });
CustomerProductInterestSchema.index({ userId: 1, affinityScore: -1 });

export const CustomerProductInterestModel =
  mongoose.models.CustomerProductInterest ||
  mongoose.model<ICustomerProductInterest>('CustomerProductInterest', CustomerProductInterestSchema);
