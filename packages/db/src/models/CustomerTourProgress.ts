import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICustomerTourProgress extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  tourId: string; // e.g. 'storefront_main_tour'
  completedSteps: number[]; // e.g. [1, 2, 3]
  currentStep: number;
  totalSteps: number;
  isCompleted: boolean;
  isSkipped: boolean;
  lastActiveAt: Date;
  completedAt?: Date;
  feedbackRating?: number;
  feedbackComment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerTourProgressSchema = new Schema<ICustomerTourProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    sessionId: { type: String, required: true, index: true },
    tourId: { type: String, required: true, default: 'storefront_main_tour', index: true },
    completedSteps: [{ type: Number }],
    currentStep: { type: Number, default: 1 },
    totalSteps: { type: Number, default: 10 },
    isCompleted: { type: Boolean, default: false, index: true },
    isSkipped: { type: Boolean, default: false, index: true },
    lastActiveAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    feedbackRating: { type: Number, min: 1, max: 5 },
    feedbackComment: { type: String },
  },
  { timestamps: true }
);

CustomerTourProgressSchema.index({ sessionId: 1, tourId: 1 }, { unique: true });

export const CustomerTourProgressModel: Model<ICustomerTourProgress> =
  mongoose.models.CustomerTourProgress ||
  mongoose.model<ICustomerTourProgress>('CustomerTourProgress', CustomerTourProgressSchema);
