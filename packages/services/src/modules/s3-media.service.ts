import crypto from 'crypto';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024; // 20 MB

export type MediaAssetKind = 'product' | 'gallery' | 'profile' | 'try-on' | 'invoice' | 'report';

export interface MediaValidationInput {
  kind: MediaAssetKind;
  mimeType: string;
  sizeBytes: number;
  filename: string;
}

export class S3MediaService {
  static validateUpload(input: MediaValidationInput): void {
    const isDocument = input.kind === 'invoice' || input.kind === 'report';
    const allowed = isDocument ? ALLOWED_DOCUMENT_MIME_TYPES : ALLOWED_IMAGE_MIME_TYPES;
    const maxBytes = isDocument ? MAX_DOCUMENT_BYTES : MAX_IMAGE_BYTES;

    if (!allowed.has(input.mimeType)) {
      throw new Error(
        `Unsupported content type "${input.mimeType}" for ${input.kind} upload.`
      );
    }

    if (input.sizeBytes <= 0 || input.sizeBytes > maxBytes) {
      throw new Error(
        `File size ${input.sizeBytes} bytes exceeds allowed limit (${maxBytes} bytes).`
      );
    }
  }

  static buildObjectKey(kind: MediaAssetKind, filename: string, ownerId?: string): string {
    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const id = crypto.randomUUID();
    const prefix = ownerId ? `${kind}/${ownerId}` : kind;
    return `nexus/${prefix}/${id}-${safeName}`;
  }

  static getPublicCdnUrl(objectKey: string): string {
    const cdnDomain = process.env.CLOUDFRONT_DOMAIN;
    if (cdnDomain) {
      const cleanDomain = cdnDomain.replace(/^https?:\/\//, '').replace(/\/$/, '');
      return `https://${cleanDomain}/${objectKey}`;
    }
    const bucket = process.env.AWS_S3_BUCKET;
    const region = process.env.AWS_REGION || 'ap-south-1';
    if (bucket) {
      return `https://${bucket}.s3.${region}.amazonaws.com/${objectKey}`;
    }
    return `/uploads/${objectKey}`;
  }

  static createPresignedUploadMetadata(input: MediaValidationInput & { ownerId?: string }) {
    this.validateUpload(input);
    const objectKey = this.buildObjectKey(input.kind, input.filename, input.ownerId);
    const bucket = process.env.AWS_S3_BUCKET || 'nexus-media-local-dev';
    const isPrivate = input.kind === 'invoice' || input.kind === 'report' || input.kind === 'try-on';

    return {
      bucket,
      objectKey,
      isPrivate,
      maxSizeBytes: input.kind === 'invoice' || input.kind === 'report' ? MAX_DOCUMENT_BYTES : MAX_IMAGE_BYTES,
      contentType: input.mimeType,
      cdnUrl: isPrivate ? null : this.getPublicCdnUrl(objectKey),
      storageMode: process.env.AWS_S3_BUCKET ? 's3' : 'local_fallback',
    };
  }
}
