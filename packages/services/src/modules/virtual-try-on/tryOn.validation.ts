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

export const NON_WEARABLE_KEYWORDS = [
  'purse',
  'bag',
  'handbag',
  'tote',
  'satchel',
  'backpack',
  'clutch',
  'wallet',
  'duffle',
  'crossbody',
  'pouch',
  'briefcase',
  'holder',
  'luggage',
  'suitcase',
  'shoes',
  'shoe',
  'sneaker',
  'boot',
  'heel',
  'sandal',
  'loafer',
  'slipper',
  'footwear',
  'watch',
  'smartwatch',
  'timepiece',
  'strap',
  'jewelry',
  'jewellery',
  'ring',
  'necklace',
  'bracelet',
  'earring',
  'pendant',
  'chain',
  'bangle',
  'belt',
  'sunglasses',
  'glasses',
  'eyewear',
  'cufflink',
  'perfume',
  'cologne',
  'fragrance',
  'mist',
  'scent',
  'deodorant',
  'lotion',
  'cream',
  'cosmetic',
  'makeup',
  'skincare',
  'serum',
  'beauty',
  'case',
  'gift card',
  'accessory',
  'accessories',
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
   * Validates if the selected garment category is supported by the AI engine.
   * Strictly detects non-wearables (purses, bags, shoes, jewelry, etc.) and rejects them.
   */
  static validateGarmentCategory(categoryString: string): {
    supported: boolean;
    normalizedCategory?: GarmentCategory;
    isRoadmapCategory: boolean;
    message?: string;
  } {
    if (!categoryString || typeof categoryString !== 'string') {
      return {
        supported: false,
        isRoadmapCategory: false,
        message: 'Product category is required to verify try-on eligibility.',
      };
    }

    const clean = categoryString.toLowerCase().trim();

    // 1. Check explicit non-wearable keywords (e.g. purse, bag, wallet, footwear, jewelry)
    const isExplicitNonWearable = NON_WEARABLE_KEYWORDS.some((kw) => {
      const regex = new RegExp(`\\b${kw}s?\\b`, 'i');
      return regex.test(clean);
    });

    // Check if an explicit primary garment keyword exists (e.g. shirt, blazer, jacket, coat, dress)
    const hasExplicitGarment = /\b(shirt|blazer|jacket|coat|suit|tuxedo|sweater|hoodie|top|dress|trousers|pant|jean|skirt)\b/i.test(clean);

    if (isExplicitNonWearable && !hasExplicitGarment) {
      return {
        supported: false,
        isRoadmapCategory: false,
        message: `Virtual Try-On is only available for wearable garments. Accessories such as "${categoryString}" cannot be tried on.`,
      };
    }

    // 2. Identify wearable categories
    let normalized: GarmentCategory | null = null;

    if (clean.includes('t-shirt') || clean.includes('tshirt') || clean.includes('tee')) {
      normalized = 't-shirts';
    } else if (clean.includes('polo')) {
      normalized = 'polo';
    } else if (clean.includes('jacket') || clean.includes('blazer') || clean.includes('coat') || clean.includes('suit') || clean.includes('tuxedo') || clean.includes('waistcoat')) {
      normalized = 'jackets';
    } else if (clean.includes('hoodie')) {
      normalized = 'hoodies';
    } else if (clean.includes('sweater') || clean.includes('cardigan') || clean.includes('knitwear') || clean.includes('pullover') || clean.includes('turtleneck') || clean.includes('crewneck') || clean.includes('knit') || clean.includes('fleece') || clean.includes('sweatshirt')) {
      normalized = 'sweaters';
    } else if (clean.includes('top') || clean.includes('blouse') || clean.includes('tunic') || clean.includes('vest')) {
      normalized = 'tops';
    } else if (clean.includes('shirt') || clean.includes('oxford') || clean.includes('flannel')) {
      normalized = 'shirts';
    } else if (clean.includes('dress') || clean.includes('gown') || clean.includes('frock') || clean.includes('kurta') || clean.includes('saree') || clean.includes('lehenga')) {
      normalized = 'dresses';
    } else if (clean.includes('trouser') || clean.includes('pant') || clean.includes('chino') || clean.includes('slacks')) {
      normalized = 'trousers';
    } else if (clean.includes('jean') || clean.includes('denim')) {
      normalized = 'jeans';
    } else if (clean.includes('skirt')) {
      normalized = 'skirts';
    }

    if (!normalized) {
      return {
        supported: false,
        isRoadmapCategory: false,
        message: `Product "${categoryString}" is not a recognized wearable garment category for virtual try-on.`,
      };
    }

    const isSupported = SUPPORTED_GARMENT_CATEGORIES.includes(normalized);
    const isRoadmap = ROADMAP_CATEGORIES.includes(normalized);

    return {
      supported: isSupported,
      normalizedCategory: normalized,
      isRoadmapCategory: isRoadmap,
      message: isRoadmap
        ? `Virtual try-on for "${normalized}" is currently in development. Upper-body garments (Shirts, T-shirts, Blazers, Jackets, Sweaters) are currently fully supported.`
        : undefined,
    };
  }

  /**
   * Comprehensive Product Try-On Eligibility Helper.
   * Examines title, category name, tags, and description.
   * Returns false immediately for purses, bags, accessories, shoes, jewelry, etc.
   */
  static isProductEligibleForTryOn(product: any): {
    isEligible: boolean;
    reason?: string;
    normalizedCategory?: GarmentCategory;
  } {
    if (!product) return { isEligible: false, reason: 'No product provided' };

    const title = (product.title || '').toLowerCase();
    const categoryName = (
      product.category?.name ||
      product.categoryId?.name ||
      product.categoryName ||
      product.category ||
      ''
    ).toLowerCase();
    const categorySlug = (
      product.category?.slug ||
      product.categoryId?.slug ||
      ''
    ).toLowerCase();
    const tags = Array.isArray(product.tags) ? product.tags.map((t: string) => t.toLowerCase()).join(' ') : '';
    const combinedText = `${title} ${categoryName} ${categorySlug} ${tags}`.trim();

    // 1. Strict check against non-wearables
    for (const kw of NON_WEARABLE_KEYWORDS) {
      const regex = new RegExp(`\\b${kw}\\b`, 'i');
      if (regex.test(combinedText)) {
        return {
          isEligible: false,
          reason: `Virtual Try-On is not available for accessories (${kw}). Try-on is enabled for wearable clothing only.`,
        };
      }
    }

    // 2. Must match at least one wearable garment category
    const catVal = this.validateGarmentCategory(combinedText);
    if (!catVal.supported && !catVal.isRoadmapCategory) {
      return {
        isEligible: false,
        reason: catVal.message || 'Product is not a wearable apparel piece.',
      };
    }

    return {
      isEligible: true,
      normalizedCategory: catVal.normalizedCategory,
    };
  }
}

export function isProductEligibleForTryOn(product: any): {
  isEligible: boolean;
  reason?: string;
  normalizedCategory?: GarmentCategory;
} {
  return TryOnValidationService.isProductEligibleForTryOn(product);
}

