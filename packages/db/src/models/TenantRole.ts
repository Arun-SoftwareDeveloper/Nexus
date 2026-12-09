import mongoose, { Schema, Document } from 'mongoose';

export type SystemTenantRole =
  | 'PLATFORM_SUPER_ADMIN'
  | 'TENANT_OWNER'
  | 'TENANT_ADMIN'
  | 'PRODUCT_MANAGER'
  | 'INVENTORY_MANAGER'
  | 'ORDER_MANAGER'
  | 'MARKETING_MANAGER'
  | 'ANALYST'
  | 'PRODUCT_EDITOR'
  | 'VIEWER';

export interface ITenantRole extends Document {
  tenantId: string; // 'nexus' for platform roles, or tenantId for tenant-specific custom roles
  roleId: string; // e.g. 'ROLE_TENANT_OWNER', 'ROLE_PRODUCT_MGR_TRENDS'
  roleName: string; // Display name e.g. 'Product Manager'
  description?: string;
  isSystemDefault: boolean;
  permissions: string[]; // List of permission keys (e.g. ['products:view', 'products:create'])
  allowedModules: string[];
  createdAt: Date;
  updatedAt: Date;
}

const TenantRoleSchema = new Schema<ITenantRole>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    roleId: { type: String, required: true, index: true },
    roleName: { type: String, required: true, trim: true },
    description: { type: String },
    isSystemDefault: { type: Boolean, default: false },
    permissions: [{ type: String }],
    allowedModules: [{ type: String }],
  },
  { timestamps: true }
);

TenantRoleSchema.index({ tenantId: 1, roleId: 1 }, { unique: true });

export const TenantRoleModel =
  mongoose.models.TenantRole || mongoose.model<ITenantRole>('TenantRole', TenantRoleSchema);
