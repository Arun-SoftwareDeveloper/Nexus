import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantUser extends Document {
  tenantId: string;
  userId: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  roleId: string; // References TenantRole.roleId
  customPermissions: string[];
  isActive: boolean;
  isOwner: boolean;
  isEmailVerified: boolean;
  approvalStatus: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  invitedBy?: string;
  invitedAt?: Date;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TenantUserSchema = new Schema<ITenantUser>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    userId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    roleId: { type: String, required: true, index: true },
    customPermissions: [{ type: String }],
    isActive: { type: Boolean, default: true, index: true },
    isOwner: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: true },
    approvalStatus: {
      type: String,
      enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED'],
      default: 'APPROVED',
      index: true,
    },
    invitedBy: { type: String },
    invitedAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

TenantUserSchema.index({ tenantId: 1, email: 1 }, { unique: true });

export const TenantUserModel =
  mongoose.models.TenantUser || mongoose.model<ITenantUser>('TenantUser', TenantUserSchema);
