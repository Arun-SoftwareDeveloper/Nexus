import mongoose, { Schema, Document } from 'mongoose';

export interface IDeliveryIssue extends Document {
  issueId: string;
  shipmentId: string;
  orderNumber: string;
  userId: mongoose.Types.ObjectId;
  courierCode: string;
  issueType: 'delayed_delivery' | 'damaged_parcel' | 'missing_items' | 'fake_attempt' | 'rude_behavior';
  description: string;
  status: 'open' | 'investigating' | 'escalated_to_courier' | 'resolved' | 'closed';
  courierResponse?: string;
  resolutionNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DeliveryIssueSchema = new Schema<IDeliveryIssue>(
  {
    issueId: { type: String, required: true, unique: true, index: true },
    shipmentId: { type: String, required: true, index: true },
    orderNumber: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    courierCode: { type: String, required: true, index: true },
    issueType: {
      type: String,
      enum: ['delayed_delivery', 'damaged_parcel', 'missing_items', 'fake_attempt', 'rude_behavior'],
      required: true,
      index: true,
    },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['open', 'investigating', 'escalated_to_courier', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    courierResponse: { type: String },
    resolutionNote: { type: String },
  },
  { timestamps: true }
);

export const DeliveryIssueModel =
  mongoose.models.DeliveryIssue ||
  mongoose.model<IDeliveryIssue>('DeliveryIssue', DeliveryIssueSchema);
