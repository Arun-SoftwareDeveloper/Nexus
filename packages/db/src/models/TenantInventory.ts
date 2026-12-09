import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantInventory extends Document {
  tenantId: string;
  sku: string;
  productId: string;
  warehouseId?: string;
  warehouseName?: string;
  availableStock: number;
  reservedStock: number;
  safetyStock: number;
  lowStockThreshold: number;
  reorderPoint: number;
  isLowStock: boolean;
  lastRestockedAt?: Date;
  adjustmentHistory: Array<{
    previousStock: number;
    newStock: number;
    adjustment: number;
    reason: string;
    adjustedBy: string;
    approvalId?: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const TenantInventorySchema = new Schema<ITenantInventory>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    sku: { type: String, required: true, index: true },
    productId: { type: String, required: true, index: true },
    warehouseId: { type: String, default: 'WH-MAIN' },
    warehouseName: { type: String, default: 'Central Fulfillment Hub' },
    availableStock: { type: Number, required: true, default: 0 },
    reservedStock: { type: Number, default: 0 },
    safetyStock: { type: Number, default: 5 },
    lowStockThreshold: { type: Number, default: 10 },
    reorderPoint: { type: Number, default: 15 },
    isLowStock: { type: Boolean, default: false, index: true },
    lastRestockedAt: { type: Date },
    adjustmentHistory: [
      {
        previousStock: { type: Number, required: true },
        newStock: { type: Number, required: true },
        adjustment: { type: Number, required: true },
        reason: { type: String, required: true },
        adjustedBy: { type: String, required: true },
        approvalId: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

TenantInventorySchema.index({ tenantId: 1, sku: 1 }, { unique: true });

export const TenantInventoryModel =
  mongoose.models.TenantInventory ||
  mongoose.model<ITenantInventory>('TenantInventory', TenantInventorySchema);
