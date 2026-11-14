import mongoose, { Schema, Document } from 'mongoose';

export interface ILiveShoppingEvent extends Document {
  title: string;
  hostName: string;
  streamUrl: string;
  thumbnailUrl: string;
  status: 'upcoming' | 'live' | 'ended';
  scheduledAt: Date;
  pinnedProductIds: mongoose.Types.ObjectId[];
  viewerCount: number;
  chatMessages: Array<{
    user: string;
    message: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const LiveShoppingEventSchema = new Schema<ILiveShoppingEvent>(
  {
    title: { type: String, required: true },
    hostName: { type: String, required: true },
    streamUrl: { type: String, required: true },
    thumbnailUrl: { type: String },
    status: {
      type: String,
      enum: ['upcoming', 'live', 'ended'],
      default: 'live',
      index: true,
    },
    scheduledAt: { type: Date, default: Date.now },
    pinnedProductIds: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    viewerCount: { type: Number, default: 142 },
    chatMessages: [
      {
        user: { type: String, required: true },
        message: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const LiveShoppingEventModel =
  mongoose.models.LiveShoppingEvent ||
  mongoose.model<ILiveShoppingEvent>('LiveShoppingEvent', LiveShoppingEventSchema);
