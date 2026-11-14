import mongoose, { Schema, Document } from 'mongoose';

export interface IReturnRequestItem {
  sku: string;
  title: string;
  quantity: number;
  reason: string;
}

export interface IReturnRequest extends Document {
  returnNumber: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  items: IReturnRequestItem[];
  status: 'requested' | 'approved' | 'picked_up' | 'inspected' | 'refunded' | 'rejected';
  pickupAwb?: string;
  refundAmountPaise: number;
  createdAt: Date;
  updatedAt: Date;
}

const ReturnRequestSchema = new Schema<IReturnRequest>(
  {
    returnNumber: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    items: [
      {
        sku: { type: String, required: true },
        title: { type: String, required: true },
        quantity: { type: Number, required: true },
        reason: { type: String, required: true },
      },
    ],
    status: {
      type: String,
      enum: ['requested', 'approved', 'picked_up', 'inspected', 'refunded', 'rejected'],
      default: 'requested',
      index: true,
    },
    pickupAwb: { type: String },
    refundAmountPaise: { type: Number, required: true },
  },
  { timestamps: true }
);

ReturnRequestSchema.index({ createdAt: -1 });

export const ReturnRequestModel =
  mongoose.models.ReturnRequest || mongoose.model<IReturnRequest>('ReturnRequest', ReturnRequestSchema);
