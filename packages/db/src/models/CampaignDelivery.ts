import mongoose, { Schema, Document } from 'mongoose';
import { CampaignDeliveryRecord } from '@nexus/types';

export interface CampaignDeliveryDocument extends Omit<CampaignDeliveryRecord, 'id'>, Document {}

const CampaignDeliverySchema = new Schema<CampaignDeliveryDocument>(
  {
    campaignId: { type: String, index: true },
    workflowId: { type: String, index: true },
    userId: { type: String, required: true, index: true },
    recipientContact: { type: String, required: true },
    channel: { type: String, enum: ['push', 'email', 'sms', 'whatsapp', 'in_app'], required: true },
    category: {
      type: String,
      enum: ['transactional', 'promotional', 'cart_recovery', 'order_update', 'price_drop', 're_engagement'],
      required: true,
    },
    status: {
      type: String,
      enum: ['queued', 'sent', 'delivered', 'opened', 'clicked', 'converted', 'failed', 'suppressed'],
      default: 'queued',
      index: true,
    },
    idempotencyKey: { type: String, required: true, unique: true },
    providerResponse: { type: Schema.Types.Mixed },
    failureReason: { type: String },
    sentAt: { type: String },
    deliveredAt: { type: String },
    clickedAt: { type: String },
    convertedAt: { type: String },
  },
  {
    timestamps: true,
  }
);

CampaignDeliverySchema.index({ campaignId: 1, status: 1 });
CampaignDeliverySchema.index({ userId: 1, createdAt: -1 });

export const CampaignDeliveryModel =
  mongoose.models.CampaignDelivery ||
  mongoose.model<CampaignDeliveryDocument>('CampaignDelivery', CampaignDeliverySchema);
