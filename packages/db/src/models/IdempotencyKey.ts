import mongoose, { Schema, Document, Model } from 'mongoose';

export type IdempotencyScope = 'checkout' | 'razorpay_webhook' | 'sqs_consumer' | 'refund';
export type IdempotencyStatus = 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

export interface IIdempotencyKey extends Document {
  scope: IdempotencyScope;
  key: string;
  requestHash?: string;
  status: IdempotencyStatus;
  responseStatus?: number;
  responseBody?: Record<string, unknown>;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const IdempotencyKeySchema = new Schema<IIdempotencyKey>(
  {
    scope: {
      type: String,
      enum: ['checkout', 'razorpay_webhook', 'sqs_consumer', 'refund'],
      required: true,
    },
    key: { type: String, required: true },
    requestHash: { type: String },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'COMPLETED', 'FAILED'],
      default: 'IN_PROGRESS',
    },
    responseStatus: { type: Number },
    responseBody: { type: Schema.Types.Mixed },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: true, collection: 'idempotency_keys' }
);

IdempotencyKeySchema.index({ scope: 1, key: 1 }, { unique: true });
IdempotencyKeySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const IdempotencyKeyModel: Model<IIdempotencyKey> =
  mongoose.models.IdempotencyKey ||
  mongoose.model<IIdempotencyKey>('IdempotencyKey', IdempotencyKeySchema);
