import { GarmentCategory, TryOnGenerationStatus, TryOnProviderType, TryOnPose } from '@nexus/types';

export interface TryOnProviderInput {
  jobId: string;
  personImage: string; // URL or base64 data URI
  garmentImage: string; // Product garment image URL
  category: GarmentCategory;
  garmentDescription?: string;
  selectedSize?: string;
  selectedColor?: string;
  options?: {
    preserveIdentity?: boolean;
    fitType?: 'regular' | 'slim' | 'relaxed';
    adjustHands?: boolean;
    lightingCorrection?: boolean;
  };
}

export interface TryOnProviderOutput {
  success: boolean;
  generatedImageUrl?: string;
  generatedPoses?: TryOnPose[];
  isFallback: boolean;
  provider: TryOnProviderType;
  processingTimeMs: number;
  stageLogs?: string[];
  errorCode?: string;
  errorMessage?: string;
}

export interface TryOnValidationResult {
  valid: boolean;
  error?: string;
  details?: {
    fileSizeBytes?: number;
    mimeType?: string;
    width?: number;
    height?: number;
    category?: GarmentCategory;
  };
}
