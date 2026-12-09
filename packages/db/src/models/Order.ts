import mongoose, { Schema, Document } from 'mongoose';
import { OrderStatus, PaymentMethod, PaymentStatus } from '@nexus/types';
import { IUserAddress } from './User';

export interface IOrderItem {
  productId: mongoose.Types.ObjectId;
  variantId: string;
  sku: string;
  title: string;
  image: string;
  attributeCombination: Record<string, string>;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  gstRate: number;
  gstAmount: number;
  hsnCode?: string;
}

export interface IOrderStatusHistory {
  status: OrderStatus;
  timestamp: Date;
  actorType: 'customer' | 'admin' | 'system';
  actorId?: string;
  reason?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId?: mongoose.Types.ObjectId;
  guestEmail?: string;
  status: OrderStatus;
  items: IOrderItem[];
  shippingAddress: IUserAddress;
  billingAddress: IUserAddress;
  couponApplied?: {
    code: string;
    discountAmount: number;
  };
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  taxTotal: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  awbCode?: string;
  courierName?: string;
  trackingUrl?: string;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  returnWindowExpiry?: Date;
  invoiceUrl?: string;
  tenantId?: string;
  statusHistory: IOrderStatusHistory[];
  notes: Array<{ text: string; authorId: string; createdAt: Date }>;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: String, required: true },
  sku: { type: String, required: true },
  title: { type: String, required: true },
  image: { type: String, required: true },
  attributeCombination: { type: Schema.Types.Mixed, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  gstRate: { type: Number, required: true },
  gstAmount: { type: Number, required: true },
  hsnCode: { type: String },
});

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true, sparse: true },
    guestEmail: { type: String, lowercase: true, trim: true },
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'packed',
        'shipped',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'return_requested',
        'return_approved',
        'returned',
        'refund_initiated',
        'refunded',
      ],
      default: 'pending',
      index: true,
    },
    items: [OrderItemSchema],
    shippingAddress: { type: Schema.Types.Mixed, required: true },
    billingAddress: { type: Schema.Types.Mixed, required: true },
    couponApplied: {
      code: { type: String },
      discountAmount: { type: Number, default: 0 },
    },
    subtotal: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    shippingCharge: { type: Number, default: 0 },
    taxTotal: { type: Number, required: true },
    grandTotal: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['razorpay', 'cod'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'],
      default: 'pending',
      index: true,
    },
    razorpayOrderId: { type: String, sparse: true, index: true },
    razorpayPaymentId: { type: String, sparse: true },
    shiprocketOrderId: { type: String },
    shiprocketShipmentId: { type: String },
    awbCode: { type: String, index: true, sparse: true },
    courierName: { type: String },
    trackingUrl: { type: String },
    estimatedDelivery: { type: Date },
    deliveredAt: { type: Date },
    cancelledAt: { type: Date },
    cancellationReason: { type: String },
    returnWindowExpiry: { type: Date },
    invoiceUrl: { type: String },
    tenantId: { type: String, default: 'nexus', index: true },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        actorType: { type: String, enum: ['customer', 'admin', 'system'], default: 'system' },
        actorId: { type: String },
        reason: { type: String },
      },
    ],
    notes: [
      {
        text: { type: String, required: true },
        authorId: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// High-performance indexes for order lifecycle, customer order history, and multi-tenant reporting
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ tenantId: 1, status: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ paymentStatus: 1, createdAt: -1 });

export const OrderModel = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
