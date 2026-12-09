import mongoose, { Schema, Document } from 'mongoose';

export interface IShipmentTrackingEvent {
  timestamp: Date;
  status: string;
  location: string;
  activity: string;
  providerRawStatus?: string;
}

export interface IShipment extends Document {
  shipmentId: string;
  orderNumber: string;
  orderId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  courierCode: string;
  courierName: string;
  awbCode: string;
  serviceType: string;
  status:
    | 'manifested'
    | 'picked_up'
    | 'in_transit'
    | 'out_for_delivery'
    | 'delivered'
    | 'failed_attempt'
    | 'rto_initiated'
    | 'rto_delivered'
    | 'lost'
    | 'damaged'
    | 'cancelled';
  paymentType: 'prepaid' | 'cod';
  codAmountPaise: number;
  weightGrams: number;
  originWarehouseCode: string;
  originPin: string;
  destinationPin: string;
  pickupAddress: any;
  deliveryAddress: any;
  estimatedDeliveryDate: Date;
  actualDeliveryDate?: Date;
  shippingCostPaise: number;
  trackingEvents: IShipmentTrackingEvent[];
  ndrDetails?: {
    attemptCount: number;
    lastReason: string;
    customerActionRequested?: string;
    nextActionDate?: Date;
  };
  proofOfDelivery?: {
    receivedBy: string;
    signatureUrl?: string;
    deliveredAt: Date;
  };
  labelUrl?: string;
  // Delivery Agent Details officially supplied by courier
  deliveryAgent?: {
    name?: string;
    phoneMasked?: string;
    assignmentStatus?: string;
    assignedAt?: Date;
    deliveryAttemptCount?: number;
    lastVerifiedAt?: Date;
  };
  // Regional Hub Details confirmed by courier tracking
  currentConfirmedHub?: {
    hubName?: string;
    address?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    contactNumber?: string;
    operatingHours?: string;
  };
  // Customer Contact Details with mask preferences
  customerInfo?: {
    name?: string;
    phoneMasked?: string;
    emailMasked?: string;
    address?: string;
    preferredLanguage?: string;
    deliveryInstructions?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ShipmentTrackingEventSchema = new Schema<IShipmentTrackingEvent>({
  timestamp: { type: Date, default: Date.now },
  status: { type: String, required: true },
  location: { type: String, default: '' },
  activity: { type: String, required: true },
  providerRawStatus: { type: String },
});

const ShipmentSchema = new Schema<IShipment>(
  {
    shipmentId: { type: String, required: true, unique: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    courierCode: { type: String, required: true, index: true },
    courierName: { type: String, required: true },
    awbCode: { type: String, required: true, unique: true, index: true },
    serviceType: { type: String, default: 'express' },
    status: {
      type: String,
      enum: [
        'manifested',
        'picked_up',
        'in_transit',
        'out_for_delivery',
        'delivered',
        'failed_attempt',
        'rto_initiated',
        'rto_delivered',
        'lost',
        'damaged',
        'cancelled',
      ],
      default: 'manifested',
      index: true,
    },
    paymentType: { type: String, enum: ['prepaid', 'cod'], default: 'prepaid' },
    codAmountPaise: { type: Number, default: 0 },
    weightGrams: { type: Number, default: 500 },
    originWarehouseCode: { type: String, default: 'WH-BLR-01' },
    originPin: { type: String, default: '560038' },
    destinationPin: { type: String, required: true, index: true },
    pickupAddress: { type: Schema.Types.Mixed },
    deliveryAddress: { type: Schema.Types.Mixed, required: true },
    estimatedDeliveryDate: { type: Date, required: true },
    actualDeliveryDate: { type: Date },
    shippingCostPaise: { type: Number, default: 4900 },
    trackingEvents: [ShipmentTrackingEventSchema],
    ndrDetails: {
      attemptCount: { type: Number, default: 0 },
      lastReason: { type: String },
      customerActionRequested: { type: String },
      nextActionDate: { type: Date },
    },
    proofOfDelivery: {
      receivedBy: { type: String },
      signatureUrl: { type: String },
      deliveredAt: { type: Date },
    },
    labelUrl: { type: String },
    deliveryAgent: {
      name: { type: String },
      phoneMasked: { type: String },
      assignmentStatus: { type: String },
      assignedAt: { type: Date },
      deliveryAttemptCount: { type: Number, default: 0 },
      lastVerifiedAt: { type: Date },
    },
    currentConfirmedHub: {
      hubName: { type: String },
      address: { type: String },
      city: { type: String },
      state: { type: String },
      pinCode: { type: String },
      contactNumber: { type: String },
      operatingHours: { type: String },
    },
    customerInfo: {
      name: { type: String },
      phoneMasked: { type: String },
      emailMasked: { type: String },
      address: { type: String },
      preferredLanguage: { type: String, default: 'English' },
      deliveryInstructions: { type: String },
    },
  },
  { timestamps: true }
);

ShipmentSchema.index({ status: 1, createdAt: -1 });

export const ShipmentModel =
  mongoose.models.Shipment || mongoose.model<IShipment>('Shipment', ShipmentSchema);
