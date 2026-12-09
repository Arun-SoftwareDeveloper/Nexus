import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomerSession extends Document {
  sessionId: string;
  userId?: mongoose.Types.ObjectId;
  startedAt: Date;
  lastActiveAt: Date;
  durationSeconds: number;
  deviceCategory: 'desktop' | 'mobile' | 'tablet';
  city?: string;
  state?: string;
  country: string;
  region: string;
  pageViews: number;
  eventsCount: number;
  hasCart: boolean;
  converted: boolean;
  orderId?: mongoose.Types.ObjectId;
  isAbandoned: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSessionSchema = new Schema<ICustomerSession>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    startedAt: { type: Date, default: Date.now, index: true },
    lastActiveAt: { type: Date, default: Date.now },
    durationSeconds: { type: Number, default: 0 },
    deviceCategory: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet'],
      default: 'desktop',
      index: true,
    },
    city: { type: String },
    state: { type: String },
    country: { type: String, default: 'India' },
    region: { type: String, default: 'IN' },
    pageViews: { type: Number, default: 1 },
    eventsCount: { type: Number, default: 1 },
    hasCart: { type: Boolean, default: false, index: true },
    converted: { type: Boolean, default: false, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    isAbandoned: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

CustomerSessionSchema.index({ startedAt: -1, converted: 1 });
CustomerSessionSchema.index({ userId: 1, startedAt: -1 });

export const CustomerSessionModel =
  mongoose.models.CustomerSession ||
  mongoose.model<ICustomerSession>('CustomerSession', CustomerSessionSchema);
