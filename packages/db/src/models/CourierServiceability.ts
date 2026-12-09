import mongoose, { Schema, Document } from 'mongoose';

export interface IServiceableCourierOption {
  courierCode: string;
  courierName: string;
  serviceType: string;
  codAvailable: boolean;
  prepaidAvailable: boolean;
  estimatedDays: number;
  baseRatePaise: number;
  rating: number;
  isPreferred: boolean;
}

export interface ICourierServiceability extends Document {
  pincode: string;
  city: string;
  state: string;
  region: string;
  isServiceable: boolean;
  preferredCourierCode: string;
  serviceableCouriers: IServiceableCourierOption[];
  lastVerifiedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceableCourierOptionSchema = new Schema<IServiceableCourierOption>({
  courierCode: { type: String, required: true },
  courierName: { type: String, required: true },
  serviceType: { type: String, default: 'express' },
  codAvailable: { type: Boolean, default: true },
  prepaidAvailable: { type: Boolean, default: true },
  estimatedDays: { type: Number, default: 3 },
  baseRatePaise: { type: Number, default: 4900 },
  rating: { type: Number, default: 4.5 },
  isPreferred: { type: Boolean, default: false },
});

const CourierServiceabilitySchema = new Schema<ICourierServiceability>(
  {
    pincode: { type: String, required: true, unique: true, trim: true, index: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true, index: true },
    region: { type: String, required: true, trim: true, index: true },
    isServiceable: { type: Boolean, default: true, index: true },
    preferredCourierCode: { type: String, default: 'shiprocket' },
    serviceableCouriers: [ServiceableCourierOptionSchema],
    lastVerifiedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const CourierServiceabilityModel =
  mongoose.models.CourierServiceability ||
  mongoose.model<ICourierServiceability>('CourierServiceability', CourierServiceabilitySchema);
