import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerProfile extends Document {
  userId: mongoose.Types.ObjectId;
  preferredLanguage: string;
  preferredRegion: string;
  preferredCurrency: string;
  marketingConsent: boolean;
  marketingConsentDate?: Date;
  totalOrders: number;
  totalSpentPaise: number;
  averageOrderValuePaise: number;
  lastPurchaseDate?: Date;
  firstPurchaseDate?: Date;
  daysSinceLastPurchase: number;
  churnRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  rfmSegment: 'CHAMPION' | 'LOYAL' | 'POTENTIAL' | 'AT_RISK' | 'HIBERNATING' | 'NEW';
  predictedLifetimeValuePaise: number;
  favouriteCategories: string[];
  favouriteBrands: string[];
  totalSessions: number;
  totalProductViews: number;
  totalCartAdditions: number;
  totalWishlistAdditions: number;
  totalSearchQueries: number;
  lastActiveDate: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerProfileSchema = new Schema<ICustomerProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    preferredLanguage: { type: String, default: 'en' },
    preferredRegion: { type: String, default: 'IN' },
    preferredCurrency: { type: String, default: 'INR' },
    marketingConsent: { type: Boolean, default: true, index: true },
    marketingConsentDate: { type: Date, default: Date.now },
    totalOrders: { type: Number, default: 0, index: true },
    totalSpentPaise: { type: Number, default: 0, index: true },
    averageOrderValuePaise: { type: Number, default: 0 },
    lastPurchaseDate: { type: Date, index: true },
    firstPurchaseDate: { type: Date },
    daysSinceLastPurchase: { type: Number, default: 0 },
    churnRisk: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'LOW',
      index: true,
    },
    rfmSegment: {
      type: String,
      enum: ['CHAMPION', 'LOYAL', 'POTENTIAL', 'AT_RISK', 'HIBERNATING', 'NEW'],
      default: 'NEW',
      index: true,
    },
    predictedLifetimeValuePaise: { type: Number, default: 0, index: true },
    favouriteCategories: [{ type: String }],
    favouriteBrands: [{ type: String }],
    totalSessions: { type: Number, default: 0 },
    totalProductViews: { type: Number, default: 0 },
    totalCartAdditions: { type: Number, default: 0 },
    totalWishlistAdditions: { type: Number, default: 0 },
    totalSearchQueries: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: Date.now, index: true },
    notes: { type: String },
  },
  { timestamps: true }
);

CustomerProfileSchema.index({ totalSpentPaise: -1, totalOrders: -1 });
CustomerProfileSchema.index({ rfmSegment: 1, churnRisk: 1 });

export const CustomerProfileModel =
  mongoose.models.CustomerProfile ||
  mongoose.model<ICustomerProfile>('CustomerProfile', CustomerProfileSchema);
