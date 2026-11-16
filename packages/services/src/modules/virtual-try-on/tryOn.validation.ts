import { GarmentCategory } from '@nexus/types';
import { TryOnValidationResult } from './tryOn.types';

export const SUPPORTED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const SUPPORTED_GARMENT_CATEGORIES: GarmentCategory[] = [
  't-shirts',
  'shirts',
  'polo',
  'tops',
  'jackets',
  'hoodies',
  'sweaters',
];

export const ROADMAP_CATEGORIES: GarmentCategory[] = [
  'dresses',
  'trousers',
  'jeans',
  'skirts',
];

export class TryOnValidationService {
  /**
   * Validates customer-uploaded photograph
   */
  static validateCustomerImage(
    imageDataOrBase64: string,
    fileSizeBytes?: number
  ): TryOnValidationResult {
    if (!imageDataOrBase64 || typeof imageDataOrBase64 !== 'string') {
      return { valid: false, error: 'A photograph is required to perform virtual try-on.' };
    }

    // Check Data URI Header
    if (imageDataOrBase64.startsWith('data:')) {
      const match = imageDataOrBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,/);
      if (!match) {
        return { valid: false, error: 'Invalid image data format. Please upload JPEG, PNG, or WebP.' };
      }

      const mimeType = match[1].toLowerCase();
      if (!SUPPORTED_MIME_TYPES.includes(mimeType)) {
        return {
          valid: false,
          error: `Unsupported file type (${mimeType}). Supported formats: JPEG, PNG, and WebP.`,
          details: { mimeType },
        };
      }

      // Calculate approximate base64 payload size
      const base64Data = imageDataOrBase64.substring(match[0].length);
      const calculatedSizeBytes = Math.round((base64Data.length * 3) / 4);

      if (calculatedSizeBytes > MAX_FILE_SIZE_BYTES) {
        return {
          valid: false,
          error: `Image exceeds maximum allowed size of 10MB (Current: ${(calculatedSizeBytes / (1024 * 1024)).toFixed(1)}MB).`,
          details: { fileSizeBytes: calculatedSizeBytes, mimeType },
        };
      }

      // Minimum size check (must be a realistic photo, not 1x1 blank image)
      if (calculatedSizeBytes < 1024) {
        return {
          valid: false,
          error: 'Image file is too small or corrupt. Please upload a clear photo.',
          details: { fileSizeBytes: calculatedSizeBytes },
        };
      }

      return {
        valid: true,
        details: {
          fileSizeBytes: calculatedSizeBytes,
          mimeType,
        },
      };
    }

    // If it's a URL (e.g. hosted on S3 or CDN)
    if (imageDataOrBase64.startsWith('http://') || imageDataOrBase64.startsWith('https://')) {
      return { valid: true };
    }

    return {
      valid: false,
      error: 'Please provide a valid image file or data URI.',
    };
  }

  /**
   * Validates if the selected garment category is supported by the AI engine
   */
  static validateGarmentCategory(categoryString: string): {
    supported: boolean;
    normalizedCategory: GarmentCategory;
    isRoadmapCategory: boolean;
    message?: string;
  } {
    const clean = categoryString.toLowerCase().trim();

    let normalized: GarmentCategory = 'shirts';

    if (clean.includes('t-shirt') || clean.includes('tshirt') || clean.includes('tee')) {
      normalized = 't-shirts';
    } else if (clean.includes('polo')) {
      normalized = 'polo';
    } else if (clean.includes('jacket') || clean.includes('blazer') || clean.includes('coat') || clean.includes('suit')) {
      normalized = 'jackets';
    } else if (clean.includes('hoodie')) {
      normalized = 'hoodies';
    } else if (clean.includes('sweater') || clean.includes('cardigan') || clean.includes('knitwear')) {
      normalized = 'sweaters';
    } else if (clean.includes('top') || clean.includes('blouse')) {
      normalized = 'tops';
    } else if (clean.includes('shirt')) {
      normalized = 'shirts';
    } else if (clean.includes('dress') || clean.includes('gown')) {
      normalized = 'dresses';
    } else if (clean.includes('trouser') || clean.includes('pant') || clean.includes('chino')) {
      normalized = 'trousers';
    } else if (clean.includes('jean')) {
      normalized = 'jeans';
    } else if (clean.includes('skirt')) {
      normalized = 'skirts';
    }

    const isSupported = SUPPORTED_GARMENT_CATEGORIES.includes(normalized);
    const isRoadmap = ROADMAP_CATEGORIES.includes(normalized);

    return {
      supported: isSupported,
      normalizedCategory: normalized,
      isRoadmapCategory: isRoadmap,
      message: isRoadmap
        ? `Virtual try-on for "${normalized}" is currently in development. Upper-body garments (Shirts, T-shirts, Jackets, Sweaters) are currently supported.`
        : undefined,
    };
  }
}
