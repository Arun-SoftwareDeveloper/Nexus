import mongoose, { Schema, Document } from 'mongoose';

export interface ICampaignApproval extends Document {
  tenantId: string;
  campaignId: string;
  campaignName: string;
  requestedBy: {
    userId?: string;
    email: string;
    name: string;
    role: string;
  };
  targetAudienceEstimate: number;
  channels: string[];
  budgetPaise?: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewerComments?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  submittedAt: Date;
}

const CampaignApprovalSchema = new Schema<ICampaignApproval>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    campaignId: { type: String, required: true, unique: true, index: true },
    campaignName: { type: String, required: true },
    requestedBy: {
      userId: { type: String },
      email: { type: String, required: true },
      name: { type: String, required: true },
      role: { type: String, required: true },
    },
    targetAudienceEstimate: { type: Number, default: 0 },
    channels: [{ type: String }],
    budgetPaise: { type: Number },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    reviewerComments: { type: String },
    reviewedBy: { type: String },
    reviewedAt: { type: Date },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CampaignApprovalSchema.index({ tenantId: 1, status: 1 });

export const CampaignApprovalModel =
  mongoose.models.CampaignApproval ||
  mongoose.model<ICampaignApproval>('CampaignApproval', CampaignApprovalSchema);
