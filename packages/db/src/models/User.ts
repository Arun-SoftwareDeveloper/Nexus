import mongoose, { Schema, Document } from 'mongoose';
import { CustomerRole } from '@nexus/types';

export interface IUserAddress {
  label?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  email: string;
  phone?: string;
  passwordHash?: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: CustomerRole;
  isEmailVerified: boolean;
  accountStatus: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'DISABLED';
  emailOtp?: string;
  emailOtpExpiresAt?: Date;
  emailVerificationTokenHash?: string;
  emailVerificationTokenExpiresAt?: Date;
  passwordResetTokenHash?: string;
  passwordResetTokenExpiresAt?: Date;
  lastVerificationEmailSentAt?: Date;
  addresses: IUserAddress[];
  wishlist: mongoose.Types.ObjectId[];
  refreshTokens: Array<{ tokenHash: string; expiresAt: Date; createdAt: Date }>;
  isPrime: boolean;
  primeExpiresAt?: Date;
  tryOnUsageCount: number;
  isActive: boolean;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IUserAddress>({
  label: { type: String, default: 'Home' },
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  addressLine1: { type: String, required: true },
  addressLine2: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  country: { type: String, default: 'India' },
  pinCode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, sparse: true, index: true },
    passwordHash: { type: String },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    avatar: { type: String },
    role: { type: String, enum: ['customer', 'guest_customer'], default: 'customer' },
    isEmailVerified: { type: Boolean, default: false },
    accountStatus: {
      type: String,
      enum: ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DISABLED'],
      default: 'PENDING_VERIFICATION',
      index: true,
    },
    emailOtp: { type: String },
    emailOtpExpiresAt: { type: Date },
    emailVerificationTokenHash: { type: String, index: true },
    emailVerificationTokenExpiresAt: { type: Date },
    passwordResetTokenHash: { type: String, index: true },
    passwordResetTokenExpiresAt: { type: Date },
    lastVerificationEmailSentAt: { type: Date },
    addresses: [AddressSchema],
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    refreshTokens: [
      {
        tokenHash: { type: String, required: true },
        expiresAt: { type: Date, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isPrime: { type: Boolean, default: false },
    primeExpiresAt: { type: Date },
    tryOnUsageCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// High-performance compound indexes for auth lookups, status filtering, and admin user tables
UserSchema.index({ accountStatus: 1, email: 1 });
UserSchema.index({ createdAt: -1 });

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
