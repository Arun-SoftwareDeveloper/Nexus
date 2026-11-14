import { connectToDatabase, UserModel, AdminUserModel } from '@nexus/db';
import { AuthUtils, TokenPayload } from '@nexus/auth-utils';
import { CustomerRole, AdminRole, Permission } from '@nexus/types';

export class AuthService {
  // 1. Customer Registration
  static async registerCustomer(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    await connectToDatabase();
    const existing = await UserModel.findOne({ email: data.email });
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const passwordHash = await AuthUtils.hashPassword(data.password);
    const emailOtp = AuthUtils.generateOtp();
    const emailOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = await UserModel.create({
      email: data.email,
      phone: data.phone,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: 'customer' as CustomerRole,
      isEmailVerified: false,
      emailOtp,
      emailOtpExpiresAt,
      addresses: [],
      wishlist: [],
    });

    return {
      userId: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      message: 'Account created. Please check your email for the verification code.',
    };
  }

  // 2. Email OTP Verification
  static async verifyEmailOtp(email: string, otp: string) {
    await connectToDatabase();
    const user = await UserModel.findOne({ email });
    if (!user) {
      throw new Error('User not found.');
    }

    if (user.isEmailVerified) {
      return { message: 'Email is already verified.' };
    }

    if (user.emailOtp !== otp || !user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) {
      throw new Error('Invalid or expired OTP code.');
    }

    user.isEmailVerified = true;
    user.emailOtp = undefined;
    user.emailOtpExpiresAt = undefined;

    // Issue tokens on verification
    const { token: refreshToken, tokenHash, expiresAt } = AuthUtils.generateRefreshToken();
    user.refreshTokens.push({ tokenHash, expiresAt, createdAt: new Date() });
    await user.save();

    const payload: TokenPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };
    const accessToken = AuthUtils.generateAccessToken(payload);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  // 3. Customer Login
  static async loginCustomer(email: string, password: string) {
    await connectToDatabase();
    const user = await UserModel.findOne({ email });
    if (!user || !user.passwordHash) {
      throw new Error('Invalid email or password.');
    }

    if (user.isBlocked) {
      throw new Error('Your account has been temporarily restricted. Please contact support.');
    }

    const isMatch = await AuthUtils.verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password.');
    }

    const { token: refreshToken, tokenHash, expiresAt } = AuthUtils.generateRefreshToken();
    user.refreshTokens.push({ tokenHash, expiresAt, createdAt: new Date() });
    // Keep max 5 active devices/refresh tokens
    if (user.refreshTokens.length > 5) {
      user.refreshTokens.shift();
    }
    await user.save();

    const payload: TokenPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    };
    const accessToken = AuthUtils.generateAccessToken(payload);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  // 4. Admin Login with Role check
  static async loginAdmin(email: string, password: string) {
    await connectToDatabase();
    const admin = await AdminUserModel.findOne({ email });
    if (!admin || !admin.isActive) {
      throw new Error('Invalid admin credentials.');
    }

    const isMatch = await AuthUtils.verifyPassword(password, admin.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid admin credentials.');
    }

    const payload: TokenPayload = {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role as AdminRole,
      permissions: admin.permissions as Permission[],
    };
    const accessToken = AuthUtils.generateAccessToken(payload);

    return {
      accessToken,
      admin: {
        id: admin._id.toString(),
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        role: admin.role,
        permissions: admin.permissions,
        isMfaEnabled: admin.isMfaEnabled,
      },
    };
  }
}
