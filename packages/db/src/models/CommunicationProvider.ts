import mongoose, { Schema, Document } from 'mongoose';
import { CommunicationProviderConfig } from '@nexus/types';

export interface CommunicationProviderDocument extends Omit<CommunicationProviderConfig, 'id'>, Document {}

const CommunicationProviderSchema = new Schema<CommunicationProviderDocument>(
  {
    channel: {
      type: String,
      enum: ['push', 'email', 'sms', 'whatsapp', 'in_app'],
      required: true,
      unique: true,
      index: true,
    },
    providerName: { type: String, required: true },
    isSandboxed: { type: Boolean, default: true }, // Default to safe simulated sandbox for demo
    isConnected: { type: Boolean, default: true },
    credentialsMasked: { type: Map, of: String, default: {} },
    senderIdentity: { type: String, default: '' },
    lastTestedAt: { type: String },
    testStatus: { type: String, enum: ['success', 'failed', 'pending'], default: 'success' },
  },
  {
    timestamps: true,
  }
);

export const CommunicationProviderModel =
  mongoose.models.CommunicationProvider ||
  mongoose.model<CommunicationProviderDocument>('CommunicationProvider', CommunicationProviderSchema);
