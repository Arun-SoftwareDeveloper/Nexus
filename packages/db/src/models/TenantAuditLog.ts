import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantAuditLog extends Document {
  tenantId: string;
  action: string;
  module: string;
  actorEmail: string;
  actorRole: string;
  ipAddress?: string;
  resourceId?: string;
  previousValue?: any;
  newValue?: any;
  status: 'SUCCESS' | 'FAILED' | 'BLOCKED';
  notes?: string;
  timestamp: Date;
}

const TenantAuditLogSchema = new Schema<ITenantAuditLog>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    action: { type: String, required: true, index: true },
    module: { type: String, required: true, index: true },
    actorEmail: { type: String, required: true, index: true },
    actorRole: { type: String, required: true },
    ipAddress: { type: String },
    resourceId: { type: String },
    previousValue: { type: Schema.Types.Mixed },
    newValue: { type: Schema.Types.Mixed },
    status: {
      type: String,
      enum: ['SUCCESS', 'FAILED', 'BLOCKED'],
      default: 'SUCCESS',
      index: true,
    },
    notes: { type: String },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

TenantAuditLogSchema.index({ tenantId: 1, timestamp: -1 });

export const TenantAuditLogModel =
  mongoose.models.TenantAuditLog ||
  mongoose.model<ITenantAuditLog>('TenantAuditLog', TenantAuditLogSchema);
