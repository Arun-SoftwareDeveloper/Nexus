import mongoose, { Schema, Document, Model } from 'mongoose';
import { TryOnGenerationStatus, TryOnProviderType } from '@nexus/types';

export interface IVirtualTryOn extends Document {
  jobId: string;
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  productId: mongoose.Types.ObjectId;
  productTitle: string;
  productSku?: string;
  garmentCategory: string;
  selectedSize: string;
  selectedColor?: string;
  uploadedImageReference: string;
  garmentImageReference: string;
  generatedImageReference?: string;
  generatedPoses?: Array<{
    poseId: string;
    poseName: string;
    imageUrl: string;
    angle: string;
    description?: string;
  }>;
  provider: TryOnProviderType;
  generationStatus: TryOnGenerationStatus;
  stageIndex: number;
  stageMessage: string;
  errorCode?: string;
  errorMessage?: string;
  isFallback: boolean;
  processingTimeMs?: number;
  consentGiven: boolean;
  addedToCart: boolean;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

const VirtualTryOnSchema = new Schema<IVirtualTryOn>(
  {
    jobId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: String, required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    productTitle: { type: String, required: true },
    productSku: { type: String },
    garmentCategory: { type: String, required: true, index: true },
    selectedSize: { type: String, required: true },
    selectedColor: { type: String },
    uploadedImageReference: { type: String, required: true },
    garmentImageReference: { type: String, required: true },
    generatedImageReference: { type: String },
    generatedPoses: [
      {
        poseId: { type: String, required: true },
        poseName: { type: String, required: true },
        imageUrl: { type: String, required: true },
        angle: { type: String },
        description: { type: String },
      },
    ],
    provider: {
      type: String,
      default: 'open_source_flux',
      index: true,
    },
    generationStatus: {
      type: String,
      enum: [
        'PENDING',
        'PREPARING',
        'ANALYZING_POSE',
        'PROCESSING_GARMENT',
        'APPLYING_GARMENT',
        'REFINING',
        'COMPLETED',
        'FAILED',
        'FALLBACK_PREVIEW',
      ],
      default: 'PENDING',
      index: true,
    },
    stageIndex: { type: Number, default: 0 },
    stageMessage: { type: String, default: 'Initializing virtual try-on workflow' },
    errorCode: { type: String },
    errorMessage: { type: String },
    isFallback: { type: Boolean, default: false },
    processingTimeMs: { type: Number },
    consentGiven: { type: Boolean, required: true, default: true },
    addedToCart: { type: Boolean, default: false },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7-day privacy retention
      index: { expires: 0 }, // TTL index for automatic privacy purging
    },
  },
  {
    timestamps: true,
  }
);

VirtualTryOnSchema.index({ createdAt: -1 });

// Invalidate cached Mongoose model in Next.js dev server hot reload environments
if (mongoose.models && (mongoose.models as any).VirtualTryOn) {
  delete (mongoose.models as any).VirtualTryOn;
}

export const VirtualTryOnModel: Model<IVirtualTryOn> =
  mongoose.models.VirtualTryOn || mongoose.model<IVirtualTryOn>('VirtualTryOn', VirtualTryOnSchema);
