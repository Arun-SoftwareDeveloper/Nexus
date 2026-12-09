import mongoose, { Schema, Document } from 'mongoose';
import { AdminRole, Permission } from '@nexus/types';

export interface IAdminUser extends Document {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: AdminRole;
  permissions: Permission[];
  isActive: boolean;
  approvalStatus: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  rejectionReason?: string;
  approvedBy?: string;
  approvedAt?: Date;
  isOwner?: boolean;
  tenantId?: string; // 'nexus' (Platform Owner) or tenantId (e.g. 'trends')
  tenantRole?: string; // e.g. 'PLATFORM_SUPER_ADMIN', 'TENANT_OWNER', 'PRODUCT_MANAGER'
  isMfaEnabled: boolean;
  mfaSecret?: string;
  mfaBackupCodes: string[];
  lastLoginAt?: Date;
  loginAttempts: number;
  lockoutUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminUserSchema = new Schema<IAdminUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    role: {
      type: String,
      enum: [
        'superadmin',
        'admin',
        'operations_admin',
        'logistics_manager',
        'regional_manager',
        'store_admin',
        'product_manager',
        'inventory_manager',
        'order_manager',
        'customer_support',
        'marketing_manager',
        'finance_manager',
        'analyst',
      ],
      default: 'store_admin',
      index: true,
    },
    permissions: [{ type: String }],
    isActive: { type: Boolean, default: false },
    approvalStatus: {
      type: String,
      enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED'],
      default: 'PENDING_APPROVAL',
      index: true,
    },
    rejectionReason: { type: String },
    approvedBy: { type: String },
    approvedAt: { type: Date },
    isOwner: { type: Boolean, default: false },
    tenantId: { type: String, default: 'nexus', index: true },
    tenantRole: { type: String, default: 'PLATFORM_SUPER_ADMIN', index: true },
    isMfaEnabled: { type: Boolean, default: false },
    mfaSecret: { type: String },
    mfaBackupCodes: [{ type: String }],
    lastLoginAt: { type: Date },
    loginAttempts: { type: Number, default: 0 },
    lockoutUntil: { type: Date },
  },
  { timestamps: true }
);

export const AdminUserModel =
  mongoose.models.AdminUser || mongoose.model<IAdminUser>('AdminUser', AdminUserSchema);
