import mongoose, { Schema, Document } from 'mongoose';

export interface ITranslationJob extends Document {
  jobId: string;
  resourceId: string;
  resourceType: string;
  sourceLanguage: string;
  targetLanguage: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  retryCount: number;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TranslationJobSchema = new Schema<ITranslationJob>(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    resourceId: { type: String, required: true, index: true },
    resourceType: { type: String, required: true, default: 'product' },
    sourceLanguage: { type: String, default: 'en-IN' },
    targetLanguage: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'completed', 'failed'],
      default: 'pending',
      index: true,
    },
    retryCount: { type: Number, default: 0 },
    error: { type: String },
  },
  { timestamps: true }
);

export const TranslationJobModel =
  mongoose.models.TranslationJob ||
  mongoose.model<ITranslationJob>('TranslationJob', TranslationJobSchema);
