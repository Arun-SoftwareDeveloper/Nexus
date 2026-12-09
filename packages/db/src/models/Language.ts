import mongoose, { Schema, Document } from 'mongoose';

export interface ILanguage extends Document {
  code: string;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  enabled: boolean;
  isDefault: boolean;
  supportedRegions: string[];
  speechLocale: string;
  voiceName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const LanguageSchema = new Schema<ILanguage>(
  {
    code: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    nativeName: { type: String, required: true, trim: true },
    direction: { type: String, enum: ['ltr', 'rtl'], default: 'ltr' },
    enabled: { type: Boolean, default: true, index: true },
    isDefault: { type: Boolean, default: false },
    supportedRegions: [{ type: String, trim: true }],
    speechLocale: { type: String, required: true, trim: true },
    voiceName: { type: String, trim: true },
  },
  { timestamps: true }
);

export const LanguageModel =
  mongoose.models.Language || mongoose.model<ILanguage>('Language', LanguageSchema);
