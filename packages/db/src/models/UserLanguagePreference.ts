import mongoose, { Schema, Document } from 'mongoose';

export interface IUserLanguagePreference extends Document {
  userId: string;
  preferredLanguage: string;
  preferredRegion: string;
  preferredVoice?: string;
  speechLanguage?: string;
  playbackSpeed: number;
  voiceEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserLanguagePreferenceSchema = new Schema<IUserLanguagePreference>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    preferredLanguage: { type: String, default: 'en-IN' },
    preferredRegion: { type: String, default: 'IN' },
    preferredVoice: { type: String },
    speechLanguage: { type: String },
    playbackSpeed: { type: Number, default: 1.0, min: 0.5, max: 2.0 },
    voiceEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const UserLanguagePreferenceModel =
  mongoose.models.UserLanguagePreference ||
  mongoose.model<IUserLanguagePreference>('UserLanguagePreference', UserLanguagePreferenceSchema);
