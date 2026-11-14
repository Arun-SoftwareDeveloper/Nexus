import mongoose, { Schema, Document } from 'mongoose';

export interface ITransaction extends Document {
  transactionId: string;
  orderId: string;
  orderNumber: string;
  amountPaise: number;
  currency: string;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod' | 'wallet';
  status: 'captured' | 'failed' | 'pending' | 'refunded';
  gateway: 'razorpay' | 'cod_manual';
  gatewayTransactionId?: string;
  gatewayResponse?: Record<string, unknown>;
  errorMessage?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    orderId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    amountPaise: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'netbanking', 'cod', 'wallet'],
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['captured', 'failed', 'pending', 'refunded'],
      required: true,
      index: true,
    },
    gateway: {
      type: String,
      enum: ['razorpay', 'cod_manual'],
      default: 'razorpay',
      index: true,
    },
    gatewayTransactionId: { type: String, index: true },
    gatewayResponse: { type: Schema.Types.Mixed },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

TransactionSchema.index({ createdAt: -1 });

export const TransactionModel =
  mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
