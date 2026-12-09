import mongoose, { Schema, Document } from 'mongoose';

export type TenantType = 'PLATFORM_OWNER' | 'BRAND_RETAILER' | 'SELLER' | 'ENTERPRISE';
export type TenantStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'SUSPENDED' | 'REJECTED' | 'ARCHIVED';
export type TenantSubscriptionTier = 'FREE' | 'STARTER' | 'GROWTH' | 'ENTERPRISE' | 'UNLIMITED';

export interface ITenant extends Document {
  tenantId: string; // Unique alphanumeric slug (e.g. 'nexus', 'trends', 'fashion-store')
  name: string;
  slug: string;
  type: TenantType;
  status: TenantStatus;
  ownerEmail: string;
  ownerName: string;
  businessRegistrationNumber?: string;
  gstNumber?: string;
  supportEmail?: string;
  supportPhone?: string;
  website?: string;
  subscriptionTier: TenantSubscriptionTier;
  modules: string[]; // e.g. ['products', 'inventory', 'orders', 'marketing', 'reports', 'team', 'settings', 'approvals']
  onboardedBy?: string;
  approvedBy?: string;
  approvedAt?: Date;
  suspendedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema = new Schema<ITenant>(
  {
    tenantId: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    type: {
      type: String,
      enum: ['PLATFORM_OWNER', 'BRAND_RETAILER', 'SELLER', 'ENTERPRISE'],
      default: 'BRAND_RETAILER',
      index: true,
    },
    status: {
      type: String,
      enum: ['PENDING_APPROVAL', 'ACTIVE', 'SUSPENDED', 'REJECTED', 'ARCHIVED'],
      default: 'ACTIVE',
      index: true,
    },
    ownerEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    ownerName: { type: String, required: true, trim: true },
    businessRegistrationNumber: { type: String },
    gstNumber: { type: String },
    supportEmail: { type: String },
    supportPhone: { type: String },
    website: { type: String },
    subscriptionTier: {
      type: String,
      enum: ['FREE', 'STARTER', 'GROWTH', 'ENTERPRISE', 'UNLIMITED'],
      default: 'GROWTH',
    },
    modules: [{ type: String }],
    onboardedBy: { type: String },
    approvedBy: { type: String },
    approvedAt: { type: Date },
    suspendedReason: { type: String },
  },
  { timestamps: true }
);

TenantSchema.index({ status: 1, type: 1 });

export const TenantModel =
  mongoose.models.Tenant || mongoose.model<ITenant>('Tenant', TenantSchema);
