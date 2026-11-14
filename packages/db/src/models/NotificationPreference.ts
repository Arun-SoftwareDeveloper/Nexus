import mongoose, { Schema, Document } from 'mongoose';
import { CustomerNotificationPreferences } from '@nexus/types';

export interface NotificationPreferenceDocument extends CustomerNotificationPreferences, Document {}

const NotificationPreferenceSchema = new Schema<NotificationPreferenceDocument>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    whatsapp: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    inApp: { type: Boolean, default: true },
    categories: {
      orderUpdates: { type: Boolean, default: true },
      promotional: { type: Boolean, default: false }, // Explicit opt-in required for promotions
      cartReminders: { type: Boolean, default: true },
      priceDrops: { type: Boolean, default: true },
      recommendations: { type: Boolean, default: true },
    },
    quietHours: {
      enabled: { type: Boolean, default: true },
      startHour: { type: Number, default: 22 }, // 10 PM
      endHour: { type: Number, default: 8 },    // 8 AM
      timezone: { type: String, default: 'Asia/Kolkata' },
    },
  },
  {
    timestamps: true,
  }
);

export const NotificationPreferenceModel =
  mongoose.models.NotificationPreference ||
  mongoose.model<NotificationPreferenceDocument>('NotificationPreference', NotificationPreferenceSchema);
