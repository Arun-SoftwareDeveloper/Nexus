import mongoose, { Schema, Document, Model } from 'mongoose';

export type OutboxStatus = 'PENDING' | 'DISPATCHED' | 'DEAD_LETTER';

export interface IOutboxEvent extends Document {
  eventId: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  correlationId?: string;
  payload: Record<string, unknown>;
  status: OutboxStatus;
  attempts: number;
  maxAttempts: number;
  nextAttemptAt: Date;
  dispatchedAt?: Date;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OutboxEventSchema = new Schema<IOutboxEvent>(
  {
    eventId: { type: String, required: true, unique: true },
    eventType: { type: String, required: true, index: true },
    aggregateType: { type: String, required: true },
    aggregateId: { type: String, required: true, index: true },
    correlationId: { type: String, index: true },
    payload: { type: Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'DISPATCHED', 'DEAD_LETTER'],
      default: 'PENDING',
    },
    attempts: { type: Number, default: 0 },
    maxAttempts: { type: Number, default: 5 },
    nextAttemptAt: { type: Date, default: () => new Date() },
    dispatchedAt: { type: Date },
    lastError: { type: String },
  },
  { timestamps: true, collection: 'outbox_events' }
);

OutboxEventSchema.index({ status: 1, nextAttemptAt: 1 });

export const OutboxEventModel: Model<IOutboxEvent> =
  mongoose.models.OutboxEvent ||
  mongoose.model<IOutboxEvent>('OutboxEvent', OutboxEventSchema);
