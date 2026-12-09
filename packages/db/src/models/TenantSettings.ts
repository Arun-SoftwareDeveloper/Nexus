import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantSettings extends Document {
  tenantId: string;
  branding: {
    logoUrl?: string;
    storeName: string;
    brandTagline?: string;
    brandColors: {
      primary: string;
      secondary: string;
      accent: string;
      sidebarBg: string;
      sidebarText: string;
    };
    faviconUrl?: string;
  };
  regional: {
    currency: string;
    supportedLanguages: string[];
    defaultLanguage: string;
    timeZone: string;
    country: string;
  };
  features: {
    autoApproveProducts: boolean;
    enableMarketplaceSync: boolean;
    enableCustomerCoupons: boolean;
    enableTryOn: boolean;
    requireTwoFactorForAdmin: boolean;
  };
  notificationPreferences: {
    emailAlerts: boolean;
    lowStockThreshold: number;
    orderWebhookUrl?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const TenantSettingsSchema = new Schema<ITenantSettings>(
  {
    tenantId: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    branding: {
      logoUrl: { type: String },
      storeName: { type: String, required: true },
      brandTagline: { type: String },
      brandColors: {
        primary: { type: String, default: '#1A1A2E' },
        secondary: { type: String, default: '#24243E' },
        accent: { type: String, default: '#E8C547' },
        sidebarBg: { type: String, default: '#1A1A2E' },
        sidebarText: { type: String, default: '#FFFFFF' },
      },
      faviconUrl: { type: String },
    },
    regional: {
      currency: { type: String, default: 'INR' },
      supportedLanguages: [{ type: String, default: ['en', 'hi', 'ta'] }],
      defaultLanguage: { type: String, default: 'en' },
      timeZone: { type: String, default: 'Asia/Kolkata' },
      country: { type: String, default: 'India' },
    },
    features: {
      autoApproveProducts: { type: Boolean, default: false },
      enableMarketplaceSync: { type: Boolean, default: true },
      enableCustomerCoupons: { type: Boolean, default: true },
      enableTryOn: { type: Boolean, default: true },
      requireTwoFactorForAdmin: { type: Boolean, default: false },
    },
    notificationPreferences: {
      emailAlerts: { type: Boolean, default: true },
      lowStockThreshold: { type: Number, default: 10 },
      orderWebhookUrl: { type: String },
    },
  },
  { timestamps: true }
);

export const TenantSettingsModel =
  mongoose.models.TenantSettings || mongoose.model<ITenantSettings>('TenantSettings', TenantSettingsSchema);
