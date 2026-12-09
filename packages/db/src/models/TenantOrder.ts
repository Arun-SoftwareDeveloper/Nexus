import mongoose, { Schema, Document } from 'mongoose';

export interface ITenantOrderItem {
  productId: string;
  sku: string;
  title: string;
  image?: string;
  quantity: number;
  unitPricePaise: number;
  totalPricePaise: number;
  attributeCombination?: Record<string, string>;
}

export interface ITenantOrder extends Document {
  tenantId: string;
  orderNumber: string;
  platformOrderId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: ITenantOrderItem[];
  subtotalPaise: number;
  taxPaise: number;
  discountPaise: number;
  grandTotalPaise: number;
  orderStatus:
    | 'PENDING'
    | 'CONFIRMED'
    | 'PROCESSING'
    | 'PACKED'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'RETURNED'
    | 'REFUNDED';
  paymentStatus: 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    city: string;
    state: string;
    pinCode: string;
    country: string;
  };
  trackingNumber?: string;
  courierName?: string;
  cancellationReason?: string;
  returnReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TenantOrderItemSchema = new Schema<ITenantOrderItem>(
  {
    productId: { type: String, required: true },
    sku: { type: String, required: true },
    title: { type: String, required: true },
    image: { type: String },
    quantity: { type: Number, required: true },
    unitPricePaise: { type: Number, required: true },
    totalPricePaise: { type: Number, required: true },
    attributeCombination: { type: Map, of: String },
  },
  { _id: false }
);

const TenantOrderSchema = new Schema<ITenantOrder>(
  {
    tenantId: { type: String, required: true, lowercase: true, trim: true, index: true },
    orderNumber: { type: String, required: true, unique: true, index: true },
    platformOrderId: { type: String, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String },
    items: [TenantOrderItemSchema],
    subtotalPaise: { type: Number, required: true },
    taxPaise: { type: Number, default: 0 },
    discountPaise: { type: Number, default: 0 },
    grandTotalPaise: { type: Number, required: true },
    orderStatus: {
      type: String,
      enum: [
        'PENDING',
        'CONFIRMED',
        'PROCESSING',
        'PACKED',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED',
        'RETURNED',
        'REFUNDED',
      ],
      default: 'CONFIRMED',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PAID', 'PENDING', 'FAILED', 'REFUNDED'],
      default: 'PAID',
      index: true,
    },
    paymentMethod: { type: String, default: 'ONLINE' },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      addressLine1: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    trackingNumber: { type: String },
    courierName: { type: String },
    cancellationReason: { type: String },
    returnReason: { type: String },
  },
  { timestamps: true }
);

TenantOrderSchema.index({ tenantId: 1, orderStatus: 1, createdAt: -1 });

export const TenantOrderModel =
  mongoose.models.TenantOrder || mongoose.model<ITenantOrder>('TenantOrder', TenantOrderSchema);
