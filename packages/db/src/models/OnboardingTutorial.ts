import mongoose, { Schema, Document, Model } from 'mongoose';

export type OnboardingAudience = 'CUSTOMER' | 'CLIENT_ADMIN' | 'STAFF' | 'ALL';
export type OnboardingModule =
  | 'STOREFRONT'
  | 'CATALOG_SEARCH'
  | 'TRY_ON'
  | 'CART_CHECKOUT'
  | 'ORDERS_TRACKING'
  | 'PROFILE_SETTINGS'
  | 'ADMIN_CONSOLE'
  | 'SELLER_CENTRAL'
  | 'INVENTORY'
  | 'MARKETING'
  | 'LOGISTICS';

export interface IOnboardingTutorial extends Document {
  title: string;
  slug: string;
  description: string;
  audience: OnboardingAudience;
  module: OnboardingModule;
  videoUrl: string;
  durationSeconds: number;
  thumbnailUrl?: string;
  chapters?: Array<{
    title: string;
    timestampSeconds: number;
    description: string;
  }>;
  stepGuide?: string[];
  isActive: boolean;
  viewCount: number;
  completionCount: number;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const OnboardingTutorialSchema = new Schema<IOnboardingTutorial>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    audience: {
      type: String,
      enum: ['CUSTOMER', 'CLIENT_ADMIN', 'STAFF', 'ALL'],
      default: 'CUSTOMER',
      index: true,
    },
    module: {
      type: String,
      enum: [
        'STOREFRONT',
        'CATALOG_SEARCH',
        'TRY_ON',
        'CART_CHECKOUT',
        'ORDERS_TRACKING',
        'PROFILE_SETTINGS',
        'ADMIN_CONSOLE',
        'SELLER_CENTRAL',
        'INVENTORY',
        'MARKETING',
        'LOGISTICS',
      ],
      default: 'STOREFRONT',
      index: true,
    },
    videoUrl: { type: String, required: true },
    durationSeconds: { type: Number, default: 120 },
    thumbnailUrl: { type: String },
    chapters: [
      {
        title: { type: String },
        timestampSeconds: { type: Number },
        description: { type: String },
      },
    ],
    stepGuide: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    viewCount: { type: Number, default: 0 },
    completionCount: { type: Number, default: 0 },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

export const OnboardingTutorialModel: Model<IOnboardingTutorial> =
  mongoose.models.OnboardingTutorial ||
  mongoose.model<IOnboardingTutorial>('OnboardingTutorial', OnboardingTutorialSchema);
