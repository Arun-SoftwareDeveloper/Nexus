import mongoose, { Schema, Document } from 'mongoose';

export interface IRegionalSettings extends Document {
  regionCode: string;
  name: string;
  defaultLanguage: string;
  supportedLanguages: string[];
  currency: string;
  currencySymbol: string;
  dateFormat: string;
  numberFormat: string;
  taxRateDefault: number;
  timeZone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RegionalSettingsSchema = new Schema<IRegionalSettings>(
  {
    regionCode: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    defaultLanguage: { type: String, required: true, trim: true },
    supportedLanguages: [{ type: String, trim: true }],
    currency: { type: String, required: true, uppercase: true, trim: true },
    currencySymbol: { type: String, required: true, trim: true },
    dateFormat: { type: String, default: 'DD/MM/YYYY' },
    numberFormat: { type: String, default: 'en-IN' },
    taxRateDefault: { type: Number, default: 12 },
    timeZone: { type: String, default: 'Asia/Kolkata' },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const RegionalSettingsModel =
  mongoose.models.RegionalSettings ||
  mongoose.model<IRegionalSettings>('RegionalSettings', RegionalSettingsSchema);
