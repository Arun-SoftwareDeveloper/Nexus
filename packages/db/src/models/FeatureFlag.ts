import mongoose, { Schema, Document } from 'mongoose';

export interface IFeatureFlag extends Document {
  key: string;
  description: string;
  isEnabled: boolean;
  category: 'ai' | 'commerce' | 'logistics' | 'marketing';
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FeatureFlagSchema = new Schema<IFeatureFlag>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    isEnabled: { type: Boolean, default: true, index: true },
    category: {
      type: String,
      enum: ['ai', 'commerce', 'logistics', 'marketing'],
      default: 'commerce',
    },
    updatedBy: { type: String },
  },
  { timestamps: true }
);

export const FeatureFlagModel =
  mongoose.models.FeatureFlag ||
  mongoose.model<IFeatureFlag>('FeatureFlag', FeatureFlagSchema);
