import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantPermission extends Document {
  permissionKey: string; // e.g. 'products:create', 'inventory:edit', 'orders:view'
  module: string; // e.g. 'products', 'inventory', 'orders', 'marketing', 'reports', 'team', 'settings', 'approvals'
  action: 'view' | 'create' | 'edit' | 'delete' | 'approve' | 'export' | 'publish' | 'manage_users';
  label: string;
  description: string;
  isPlatformLevelOnly: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TenantPermissionSchema = new Schema<ITenantPermission>(
  {
    permissionKey: { type: String, required: true, unique: true, index: true },
    module: { type: String, required: true, index: true },
    action: {
      type: String,
      enum: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'publish', 'manage_users'],
      required: true,
    },
    label: { type: String, required: true },
    description: { type: String, required: true },
    isPlatformLevelOnly: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const TenantPermissionModel =
  mongoose.models.TenantPermission ||
  mongoose.model<ITenantPermission>('TenantPermission', TenantPermissionSchema);
