import mongoose, { Schema, Document } from 'mongoose';

export interface ICommunicationPreference extends Document {
  tenantId: string;
  userId?: string;
  email: string;
  preferredLanguage: string; // e.g. 'en', 'ta', 'hi', 'te'
  preferredChannel: 'email' | 'push' | 'sms' | 'in_app';
  quietHoursStart?: string; // '22:00'
  quietHoursEnd?: string; // '08:00'
  frequencyCapPerWeek: number; // max promotional messages per week
  updatedAt: Date;
}

const CommunicationPreferenceSchema = new Schema<ICommunicationPreference>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    userId: { type: String, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    preferredLanguage: { type: String, default: 'en', index: true },
    preferredChannel: { type: String, enum: ['email', 'push', 'sms', 'in_app'], default: 'email' },
    quietHoursStart: { type: String, default: '22:00' },
    quietHoursEnd: { type: String, default: '08:00' },
    frequencyCapPerWeek: { type: Number, default: 3 },
  },
  { timestamps: true }
);

CommunicationPreferenceSchema.index({ tenantId: 1, email: 1 }, { unique: true });

export const CommunicationPreferenceModel =
  mongoose.models.CommunicationPreference ||
  mongoose.model<ICommunicationPreference>('CommunicationPreference', CommunicationPreferenceSchema);
