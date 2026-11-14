import mongoose, { Schema, Document } from 'mongoose';

export interface ILoyaltyAccount extends Document {
  userId: mongoose.Types.ObjectId;
  pointsBalance: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  referralCode: string;
  referredBy?: mongoose.Types.ObjectId;
  referredCount: number;
  history: Array<{
    points: number;
    reason: string;
    type: 'earn' | 'redeem';
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const LoyaltyAccountSchema = new Schema<ILoyaltyAccount>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    pointsBalance: { type: Number, default: 100, min: 0 },
    tier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum'],
      default: 'bronze',
      index: true,
    },
    referralCode: { type: String, required: true, unique: true, uppercase: true },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    referredCount: { type: Number, default: 0 },
    history: [
      {
        points: { type: Number, required: true },
        reason: { type: String, required: true },
        type: { type: String, enum: ['earn', 'redeem'], required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const LoyaltyAccountModel =
  mongoose.models.LoyaltyAccount ||
  mongoose.model<ILoyaltyAccount>('LoyaltyAccount', LoyaltyAccountSchema);
