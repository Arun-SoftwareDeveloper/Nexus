import mongoose, { Schema, Document } from 'mongoose';
import { CampaignRecord, CampaignObjective, CampaignType, CampaignStatus } from '@nexus/types';

export interface CampaignDocument extends Omit<CampaignRecord, 'id'>, Document {}

const CampaignSchema = new Schema<CampaignDocument>(
  {
    name: { type: String, required: true },
    description: { type: String },
    objective: {
      type: String,
      enum: ['cart_recovery', 'flash_sale', 'vip_invitation', 'seasonal_lookbook', 're_engagement', 'welcome_series'],
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['manual', 'scheduled', 'triggered'],
      default: 'manual',
    },
    channels: [{ type: String, enum: ['push', 'email', 'sms', 'whatsapp', 'in_app'] }],
    targetSegmentId: { type: String },
    targetAudienceEstimate: { type: Number, default: 0 },
    content: {
      subject: { type: String },
      pushTitle: { type: String },
      body: { type: String, required: true },
      smsBody: { type: String },
      whatsappTemplate: { type: String },
      deepLink: { type: String },
      couponCode: { type: String },
      variables: { type: Map, of: String },
    },
    scheduledAt: { type: String },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'running', 'paused', 'completed', 'cancelled'],
      default: 'draft',
      index: true,
    },
    stats: {
      totalTargeted: { type: Number, default: 0 },
      sentCount: { type: Number, default: 0 },
      deliveredCount: { type: Number, default: 0 },
      openedCount: { type: Number, default: 0 },
      clickedCount: { type: Number, default: 0 },
      convertedCount: { type: Number, default: 0 },
      failedCount: { type: Number, default: 0 },
      recoveredRevenuePaise: { type: Number, default: 0 },
    },
    approvedBy: { type: String },
  },
  {
    timestamps: true,
  }
);

CampaignSchema.index({ status: 1, scheduledAt: 1 });

export const CampaignModel =
  mongoose.models.Campaign || mongoose.model<CampaignDocument>('Campaign', CampaignSchema);
