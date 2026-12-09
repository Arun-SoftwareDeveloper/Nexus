import mongoose, { Schema, Document } from 'mongoose';

export interface IVoiceUsageLog extends Document {
  userId?: string;
  provider: string;
  language: string;
  operation: 'speech-to-text' | 'text-to-speech' | 'voice-assistant' | 'voice-translate';
  queryText?: string;
  responseText?: string;
  durationMs: number;
  status: 'success' | 'failed';
  estimatedCostUsd: number;
  createdAt: Date;
}

const VoiceUsageLogSchema = new Schema<IVoiceUsageLog>(
  {
    userId: { type: String, index: true },
    provider: { type: String, required: true, default: 'neural-voice' },
    language: { type: String, required: true, index: true },
    operation: {
      type: String,
      enum: ['speech-to-text', 'text-to-speech', 'voice-assistant', 'voice-translate'],
      required: true,
      index: true,
    },
    queryText: { type: String },
    responseText: { type: String },
    durationMs: { type: Number, default: 0 },
    status: { type: String, enum: ['success', 'failed'], default: 'success', index: true },
    estimatedCostUsd: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

VoiceUsageLogSchema.index({ createdAt: -1 });

export const VoiceUsageLogModel =
  mongoose.models.VoiceUsageLog ||
  mongoose.model<IVoiceUsageLog>('VoiceUsageLog', VoiceUsageLogSchema);
