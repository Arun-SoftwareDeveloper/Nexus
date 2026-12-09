import mongoose, { Schema, Document } from 'mongoose';

export interface IWishlistEntry extends Document {
  userId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  addedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WishlistSchema = new Schema<IWishlistEntry>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound index to strictly prevent duplicate wishlist entries per user and product
WishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });
WishlistSchema.index({ userId: 1, addedAt: -1 });

export const WishlistModel =
  mongoose.models.Wishlist || mongoose.model<IWishlistEntry>('Wishlist', WishlistSchema);
