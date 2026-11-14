import mongoose, { Schema, Document } from 'mongoose';

export interface IVendor extends Document {
  storeName: string;
  legalEntity: string;
  gstin: string;
  email: string;
  phone: string;
  commissionRate: number; // e.g. 15%
  rating: number;
  status: 'pending' | 'approved' | 'suspended';
  bankDetails: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
  totalProducts: number;
  totalPayouts: number;
  createdAt: Date;
  updatedAt: Date;
}

const VendorSchema = new Schema<IVendor>(
  {
    storeName: { type: String, required: true, trim: true },
    legalEntity: { type: String, required: true },
    gstin: { type: String, required: true, uppercase: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    commissionRate: { type: Number, default: 12, min: 0, max: 100 },
    rating: { type: Number, default: 5.0 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'suspended'],
      default: 'approved',
      index: true,
    },
    bankDetails: {
      accountHolderName: { type: String },
      accountNumber: { type: String },
      ifscCode: { type: String },
      bankName: { type: String },
    },
    totalProducts: { type: Number, default: 0 },
    totalPayouts: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const VendorModel =
  mongoose.models.Vendor || mongoose.model<IVendor>('Vendor', VendorSchema);
