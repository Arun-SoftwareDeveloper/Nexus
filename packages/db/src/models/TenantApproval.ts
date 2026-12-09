import mongoose, { Schema, Document } from 'mongoose';

export type TenantApprovalType =
  | 'NEW_ADMIN'
  | 'PRODUCT_PUBLISH'
  | 'STOCK_ADJUSTMENT'
  | 'CAMPAIGN_LAUNCH'
  | 'FEATURE_REQUEST'
  | 'PRICING_CHANGE'
  | 'TENANT_ONBOARDING';

export interface ITenantApproval extends Document {
  approvalId: string;
  tenantId: string;
  requestType: TenantApprovalType;
  requestedAction: string;
  resourceId?: string;
  resourceType: string;
  previousValue?: any;
  proposedValue?: any;
  requestedBy: {
    userId?: string;
    email: string;
    name: string;
    role: string;
  };
  assignedReviewerRole: string; // e.g. 'PLATFORM_SUPER_ADMIN' or 'TENANT_OWNER'
  assignedReviewerEmail?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewerComments?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  auditTrail: Array<{
    action: string;
    actor: string;
    timestamp: Date;
    note?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const TenantApprovalSchema = new Schema<ITenantApproval>(
  {
    approvalId: { type: String, required: true, unique: true, index: true },
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    requestType: {
      type: String,
      enum: [
        'NEW_ADMIN',
        'PRODUCT_PUBLISH',
        'STOCK_ADJUSTMENT',
        'CAMPAIGN_LAUNCH',
        'FEATURE_REQUEST',
        'PRICING_CHANGE',
        'TENANT_ONBOARDING',
      ],
      required: true,
      index: true,
    },
    requestedAction: { type: String, required: true },
    resourceId: { type: String, index: true },
    resourceType: { type: String, required: true },
    previousValue: { type: Schema.Types.Mixed },
    proposedValue: { type: Schema.Types.Mixed },
    requestedBy: {
      userId: { type: String },
      email: { type: String, required: true },
      name: { type: String, required: true },
      role: { type: String, required: true },
    },
    assignedReviewerRole: { type: String, default: 'PLATFORM_SUPER_ADMIN' },
    assignedReviewerEmail: { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
      index: true,
    },
    reviewerComments: { type: String },
    reviewedBy: { type: String },
    reviewedAt: { type: Date },
    auditTrail: [
      {
        action: { type: String, required: true },
        actor: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String },
      },
    ],
  },
  { timestamps: true }
);

TenantApprovalSchema.index({ tenantId: 1, status: 1, createdAt: -1 });

export const TenantApprovalModel =
  mongoose.models.TenantApproval ||
  mongoose.model<ITenantApproval>('TenantApproval', TenantApprovalSchema);
