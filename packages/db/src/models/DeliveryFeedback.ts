import mongoose, { Schema, Document } from 'mongoose';

export interface IDeliveryFeedback extends Document {
  shipmentId: string;
  orderNumber: string;
  userId: mongoose.Types.ObjectId;
  courierCode: string;
  rating: number; // 1-5
  timelinessScore: number; // 1-5
  packageCondition: 'intact' | 'minor_damage' | 'severely_damaged';
  courierBehavior: 'polite' | 'average' | 'unprofessional';
  comments?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DeliveryFeedbackSchema = new Schema<IDeliveryFeedback>(
  {
    shipmentId: { type: String, required: true, unique: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    courierCode: { type: String, required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    timelinessScore: { type: Number, required: true, min: 1, max: 5 },
    packageCondition: {
      type: String,
      enum: ['intact', 'minor_damage', 'severely_damaged'],
      default: 'intact',
    },
    courierBehavior: {
      type: String,
      enum: ['polite', 'average', 'unprofessional'],
      default: 'polite',
    },
    comments: { type: String },
  },
  { timestamps: true }
);

export const DeliveryFeedbackModel =
  mongoose.models.DeliveryFeedback ||
  mongoose.model<IDeliveryFeedback>('DeliveryFeedback', DeliveryFeedbackSchema);
