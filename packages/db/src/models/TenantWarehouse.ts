import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantWarehouse extends Document {
  tenantId: string;
  warehouseId: string;
  name: string;
  code: string;
  address: {
    street: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
  };
  contactPerson: string;
  contactPhone: string;
  isActive: boolean;
  isDefault: boolean;
  totalCapacityUnits: number;
  utilizedUnits: number;
  createdAt: Date;
  updatedAt: Date;
}

const TenantWarehouseSchema = new Schema<ITenantWarehouse>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    warehouseId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    contactPerson: { type: String, required: true },
    contactPhone: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false },
    totalCapacityUnits: { type: Number, default: 50000 },
    utilizedUnits: { type: Number, default: 0 },
  },
  { timestamps: true }
);

TenantWarehouseSchema.index({ tenantId: 1, code: 1 });

export const TenantWarehouseModel =
  mongoose.models.TenantWarehouse ||
  mongoose.model<ITenantWarehouse>('TenantWarehouse', TenantWarehouseSchema);
