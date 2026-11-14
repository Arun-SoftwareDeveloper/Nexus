import mongoose, { Schema, Document } from 'mongoose';
import { InAppNotification, NotificationCategory, NotificationPriority } from '@nexus/types';

export interface NotificationDocument extends Omit<InAppNotification, 'id'>, Document {}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: {
      type: String,
      enum: ['transactional', 'promotional', 'cart_recovery', 'order_update', 'price_drop', 're_engagement'],
      default: 'transactional',
      index: true,
    },
    priority: {
      type: String,
      enum: ['critical', 'high', 'normal', 'low'],
      default: 'normal',
    },
    deepLink: { type: String },
    metadata: { type: Schema.Types.Mixed },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: String },
  },
  {
    timestamps: true,
  }
);

NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const NotificationModel =
  mongoose.models.Notification || mongoose.model<NotificationDocument>('Notification', NotificationSchema);
