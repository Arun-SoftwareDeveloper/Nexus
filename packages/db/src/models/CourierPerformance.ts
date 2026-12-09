import mongoose, { Schema, Document } from 'mongoose';

export interface ICourierPerformance extends Document {
  courierCode: string;
  courierName: string;
  serviceType: string;
  originPin?: string;
  destinationPin?: string;
  destinationCity: string;
  destinationState: string;
  destinationRegion: string;
  period: string;
  totalShipments: number;
  deliveredCount: number;
  onTimeCount: number;
  delayedCount: number;
  failedAttemptsCount: number;
  rtoCount: number;
  customerComplaintsCount: number;
  lostDamagedCount: number;
  avgDeliveryHours: number;
  avgShippingCostPaise: number;
  codRemittanceDays: number;
  onTimePercentage: number;
  deliverySuccessRate: number;
  rtoRate: number;
  calculatedScore: number;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW' | 'INSUFFICIENT_DATA';
  lastShipmentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CourierPerformanceSchema = new Schema<ICourierPerformance>(
  {
    courierCode: { type: String, required: true, lowercase: true, trim: true, index: true },
    courierName: { type: String, required: true, trim: true },
    serviceType: { type: String, default: 'express', trim: true },
    originPin: { type: String, trim: true },
    destinationPin: { type: String, trim: true, index: true },
    destinationCity: { type: String, required: true, trim: true },
    destinationState: { type: String, required: true, trim: true, index: true },
    destinationRegion: { type: String, required: true, trim: true, index: true },
    period: { type: String, default: 'all_time', index: true },
    totalShipments: { type: Number, default: 0, min: 0 },
    deliveredCount: { type: Number, default: 0, min: 0 },
    onTimeCount: { type: Number, default: 0, min: 0 },
    delayedCount: { type: Number, default: 0, min: 0 },
    failedAttemptsCount: { type: Number, default: 0, min: 0 },
    rtoCount: { type: Number, default: 0, min: 0 },
    customerComplaintsCount: { type: Number, default: 0, min: 0 },
    lostDamagedCount: { type: Number, default: 0, min: 0 },
    avgDeliveryHours: { type: Number, default: 48 },
    avgShippingCostPaise: { type: Number, default: 7500 },
    codRemittanceDays: { type: Number, default: 3 },
    onTimePercentage: { type: Number, default: 0 },
    deliverySuccessRate: { type: Number, default: 0 },
    rtoRate: { type: Number, default: 0 },
    calculatedScore: { type: Number, default: 0 },
    confidence: {
      type: String,
      enum: ['HIGH', 'MEDIUM', 'LOW', 'INSUFFICIENT_DATA'],
      default: 'INSUFFICIENT_DATA',
      index: true,
    },
    lastShipmentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CourierPerformanceSchema.index(
  { courierCode: 1, destinationState: 1, destinationPin: 1, period: 1 },
  { unique: true }
);

export const CourierPerformanceModel =
  mongoose.models.CourierPerformance ||
  mongoose.model<ICourierPerformance>('CourierPerformance', CourierPerformanceSchema);
