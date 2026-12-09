import mongoose, { Schema, Document } from 'mongoose';

export interface IRegionalCourierContact {
  region: string;
  state: string;
  city: string;
  hubName: string;
  phone: string;
  email: string;
  address: string;
  operatingHours: string;
  isVerified: boolean;
  verifiedBy?: string;
  verifiedAt?: Date;
  isActive: boolean;
}

export interface IProviderAccountManager {
  name: string;
  phone: string;
  email: string;
  accountId: string;
  isVerified: boolean;
}

export interface ICourierProvider extends Document {
  code: string;
  name: string;
  isActive: boolean;
  isPrimary: boolean;
  supportedServiceTypes: string[];
  capabilities: {
    cod: boolean;
    reversePickup: boolean;
    ndrManagement: boolean;
    realTimeTracking: boolean;
    international: boolean;
  };
  apiEndpoint: string;
  credentialsConfigured: boolean;
  accountStatus: 'connected' | 'disconnected' | 'testing' | 'error';
  healthStatus: 'healthy' | 'degraded' | 'down';
  lastHealthCheckAt: Date;
  averageLatencyMs: number;
  rateCard: {
    withinStateBasePaise: number;
    otherStateBasePaise: number;
    codFeePaise: number;
    fuelSurchargePct: number;
  };
  // Official Support Directory Information
  supportPhone: string;
  supportEmail: string;
  supportPortalUrl: string;
  escalationUrl: string;
  apiDocsUrl: string;
  supportAvailability: string;
  isContactVerified: boolean;
  lastContactVerifiedAt?: Date;
  contactVerifiedBy?: string;
  regionalContacts: IRegionalCourierContact[];
  accountManager?: IProviderAccountManager;
  createdAt: Date;
  updatedAt: Date;
}

const CourierProviderSchema = new Schema<ICourierProvider>(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true, index: true },
    isPrimary: { type: Boolean, default: false },
    supportedServiceTypes: [{ type: String, trim: true }],
    capabilities: {
      cod: { type: Boolean, default: true },
      reversePickup: { type: Boolean, default: true },
      ndrManagement: { type: Boolean, default: true },
      realTimeTracking: { type: Boolean, default: true },
      international: { type: Boolean, default: false },
    },
    apiEndpoint: { type: String, required: true },
    credentialsConfigured: { type: Boolean, default: false },
    accountStatus: {
      type: String,
      enum: ['connected', 'disconnected', 'testing', 'error'],
      default: 'disconnected',
      index: true,
    },
    healthStatus: {
      type: String,
      enum: ['healthy', 'degraded', 'down'],
      default: 'healthy',
    },
    lastHealthCheckAt: { type: Date, default: Date.now },
    averageLatencyMs: { type: Number, default: 120 },
    rateCard: {
      withinStateBasePaise: { type: Number, default: 4900 },
      otherStateBasePaise: { type: Number, default: 9900 },
      codFeePaise: { type: Number, default: 3500 },
      fuelSurchargePct: { type: Number, default: 10 },
    },
    supportPhone: { type: String, default: '1800-266-6123' },
    supportEmail: { type: String, default: 'support@logistics.nexus.com' },
    supportPortalUrl: { type: String, default: 'https://support.logistics.nexus.com' },
    escalationUrl: { type: String, default: 'https://escalations.logistics.nexus.com' },
    apiDocsUrl: { type: String, default: 'https://docs.logistics.nexus.com' },
    supportAvailability: { type: String, default: '24/7 Operations Helpdesk' },
    isContactVerified: { type: Boolean, default: true },
    lastContactVerifiedAt: { type: Date, default: Date.now },
    contactVerifiedBy: { type: String, default: 'SYSTEM' },
    regionalContacts: [
      {
        region: { type: String, required: true },
        state: { type: String, required: true },
        city: { type: String, required: true },
        hubName: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true },
        address: { type: String, required: true },
        operatingHours: { type: String, default: '08:00 - 20:00 IST' },
        isVerified: { type: Boolean, default: true },
        verifiedBy: { type: String },
        verifiedAt: { type: Date },
        isActive: { type: Boolean, default: true },
      },
    ],
    accountManager: {
      name: { type: String },
      phone: { type: String },
      email: { type: String },
      accountId: { type: String },
      isVerified: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const CourierProviderModel =
  mongoose.models.CourierProvider ||
  mongoose.model<ICourierProvider>('CourierProvider', CourierProviderSchema);
