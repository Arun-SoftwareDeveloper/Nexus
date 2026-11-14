import mongoose, { Schema, Document } from 'mongoose';

export interface IRefund extends Document {
  refundNumber: string;
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  reason: string;
  status: 'processed' | 'pending' | 'failed';
  gatewayRefundId?: string;
  processedBy?: string;
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RefundSchema = new Schema<IRefund>(
  {
    refundNumber: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    amountPaise: { type: Number, required: true },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ['processed', 'pending', 'failed'],
      default: 'processed',
      index: true,
    },
    gatewayRefundId: { type: String, index: true },
    processedBy: { type: String, default: 'SYSTEM' },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

RefundSchema.index({ createdAt: -1 });

export const RefundModel =
  mongoose.models.Refund || mongoose.model<IRefund>('Refund', RefundSchema);
