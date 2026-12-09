import mongoose, { Schema, Document } from 'mongoose';

export interface ICourierSwitchRequest extends Document {
  requestId: string;
  scope: 'global' | 'region' | 'pincode';
  targetRegion?: string;
  targetPincode?: string;
  currentCourier: {
    code: string;
    name: string;
    score: number;
    costPaise: number;
    onTimeRate: number;
  };
  proposedCourier: {
    code: string;
    name: string;
    score: number;
    costPaise: number;
    onTimeRate: number;
  };
  triggerReason: string;
  financialImpact: string;
  riskAssessment: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ROLLED_BACK';
  requestedBy: {
    id: string;
    email: string;
    name: string;
  };
  approvalDecision?: {
    decidedBy: string;
    decidedAt: Date;
    decisionNote: string;
  };
  appliedAt?: Date;
  rolledBackAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CourierSwitchRequestSchema = new Schema<ICourierSwitchRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    scope: { type: String, enum: ['global', 'region', 'pincode'], default: 'region', index: true },
    targetRegion: { type: String, trim: true },
    targetPincode: { type: String, trim: true },
    currentCourier: {
      code: { type: String, required: true },
      name: { type: String, required: true },
      score: { type: Number, default: 0 },
      costPaise: { type: Number, default: 0 },
      onTimeRate: { type: Number, default: 0 },
    },
    proposedCourier: {
      code: { type: String, required: true },
      name: { type: String, required: true },
      score: { type: Number, default: 0 },
      costPaise: { type: Number, default: 0 },
      onTimeRate: { type: Number, default: 0 },
    },
    triggerReason: { type: String, required: true },
    financialImpact: { type: String, required: true },
    riskAssessment: { type: String, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'ROLLED_BACK'],
      default: 'PENDING',
      index: true,
    },
    requestedBy: {
      id: { type: String, required: true },
      email: { type: String, required: true },
      name: { type: String, required: true },
    },
    approvalDecision: {
      decidedBy: { type: String },
      decidedAt: { type: Date },
      decisionNote: { type: String },
    },
    appliedAt: { type: Date },
    rolledBackAt: { type: Date },
  },
  { timestamps: true }
);

CourierSwitchRequestSchema.index({ status: 1, createdAt: -1 });

export const CourierSwitchRequestModel =
  mongoose.models.CourierSwitchRequest ||
  mongoose.model<ICourierSwitchRequest>('CourierSwitchRequest', CourierSwitchRequestSchema);
