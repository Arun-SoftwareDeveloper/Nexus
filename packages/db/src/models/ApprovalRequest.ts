import mongoose, { Schema, Document } from 'mongoose';
import { ApprovalRequestType, ApprovalStatus } from '@nexus/types';

export interface IApprovalRequest extends Document {
  requestId: string;
  requestedBy: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  requestType: ApprovalRequestType;
  entityReference: {
    entityType: string;
    entityId: string;
    label: string;
  };
  currentValue?: any;
  proposedValue: any;
  reason: string;
  assignedApproverRole: string;
  assignedApproverId?: string;
  status: ApprovalStatus;
  approvalComments?: string;
  reviewedBy?: {
    id: string;
    email: string;
    name: string;
  };
  reviewedAt?: Date;
  executionResult?: {
    success: boolean;
    executedAt?: Date;
    details?: any;
    error?: string;
  };
  auditHistory: Array<{
    action: string;
    actorId: string;
    actorEmail: string;
    timestamp: Date;
    note?: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const ApprovalRequestSchema = new Schema<IApprovalRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    requestedBy: {
      id: { type: String, required: true },
      email: { type: String, required: true },
      name: { type: String, required: true },
      role: { type: String, required: true },
    },
    requestType: {
      type: String,
      enum: [
        'product_deletion',
        'product_price_change',
        'large_discount',
        'bulk_product_update',
        'refund_approval',
        'order_cancellation_exception',
        'inventory_adjustment',
        'campaign_launch',
        'user_role_change',
        'admin_permission_change',
        'sensitive_account_action',
        'admin_registration_approval',
        'courier_switch_approval',
        'courier_provider_connect',
        'shipping_policy_change',
        'warehouse_transfer_approval',
      ],
      required: true,
      index: true,
    },
    entityReference: {
      entityType: { type: String, required: true },
      entityId: { type: String, required: true },
      label: { type: String, required: true },
    },
    currentValue: { type: Schema.Types.Mixed },
    proposedValue: { type: Schema.Types.Mixed, required: true },
    reason: { type: String, required: true },
    assignedApproverRole: { type: String, default: 'superadmin', index: true },
    assignedApproverId: { type: String },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
      default: 'PENDING',
      index: true,
    },
    approvalComments: { type: String },
    reviewedBy: {
      id: { type: String },
      email: { type: String },
      name: { type: String },
    },
    reviewedAt: { type: Date },
    executionResult: {
      success: { type: Boolean },
      executedAt: { type: Date },
      details: { type: Schema.Types.Mixed },
      error: { type: String },
    },
    auditHistory: [
      {
        action: { type: String, required: true },
        actorId: { type: String, required: true },
        actorEmail: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        note: { type: String },
      },
    ],
  },
  { timestamps: true }
);

ApprovalRequestSchema.index({ status: 1, createdAt: -1 });

export const ApprovalRequestModel =
  mongoose.models.ApprovalRequest || mongoose.model<IApprovalRequest>('ApprovalRequest', ApprovalRequestSchema);
