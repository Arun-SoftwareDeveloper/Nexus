import mongoose, { Schema, Document } from 'mongoose';

export interface ILocalizedContent extends Document {
  resourceType: 'product' | 'category' | 'ui' | 'notification' | 'email';
  resourceId: string;
  languageCode: string;
  translatedFields: Record<string, any>;
  translationStatus: 'pending' | 'processing' | 'completed' | 'failed' | 'needs_review';
  provider: string;
  originalContentHash?: string;
  version: number;
  approvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LocalizedContentSchema = new Schema<ILocalizedContent>(
  {
    resourceType: {
      type: String,
      enum: ['product', 'category', 'ui', 'notification', 'email'],
      required: true,
      index: true,
    },
    resourceId: { type: String, required: true, index: true },
    languageCode: { type: String, required: true, index: true },
    translatedFields: { type: Schema.Types.Mixed, required: true },
    translationStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'needs_review'],
      default: 'completed',
      index: true,
    },
    provider: { type: String, default: 'ai-neural' },
    originalContentHash: { type: String },
    version: { type: Number, default: 1 },
    approvedBy: { type: String },
  },
  { timestamps: true }
);

// Compound unique index for rapid cache lookups and prevent duplicate language rows per resource
LocalizedContentSchema.index(
  { resourceType: 1, resourceId: 1, languageCode: 1 },
  { unique: true }
);

export const LocalizedContentModel =
  mongoose.models.LocalizedContent ||
  mongoose.model<ILocalizedContent>('LocalizedContent', LocalizedContentSchema);
