import mongoose, { Schema, Document } from 'mongoose';

export interface IWarehouse extends Document {
  code: string;
  name: string;
  city: string;
  state: string;
  pincode: string;
  capacityUnits: number;
  isActive: boolean;
  inventory: Array<{
    sku: string;
    stock: number;
    binLocation: string;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const WarehouseSchema = new Schema<IWarehouse>(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    capacityUnits: { type: Number, default: 50000 },
    isActive: { type: Boolean, default: true, index: true },
    inventory: [
      {
        sku: { type: String, required: true },
        stock: { type: Number, default: 0 },
        binLocation: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export const WarehouseModel =
  mongoose.models.Warehouse || mongoose.model<IWarehouse>('Warehouse', WarehouseSchema);
