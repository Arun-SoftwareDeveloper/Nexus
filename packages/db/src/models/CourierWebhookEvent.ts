import mongoose, { Schema, Document } from 'mongoose';

export interface ICourierWebhookEvent extends Document {
  eventId: string;
  provider: string;
  awbCode: string;
  eventType: string;
  payload: any;
  processed: boolean;
  processedAt?: Date;
  error?: string;
  createdAt: Date;
}

const CourierWebhookEventSchema = new Schema<ICourierWebhookEvent>(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    provider: { type: String, required: true, lowercase: true, index: true },
    awbCode: { type: String, required: true, index: true },
    eventType: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, required: true },
    processed: { type: Boolean, default: false, index: true },
    processedAt: { type: Date },
    error: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const CourierWebhookEventModel =
  mongoose.models.CourierWebhookEvent ||
  mongoose.model<ICourierWebhookEvent>('CourierWebhookEvent', CourierWebhookEventSchema);
