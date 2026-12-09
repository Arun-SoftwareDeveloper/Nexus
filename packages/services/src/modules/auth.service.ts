import { connectToDatabase, UserModel, AdminUserModel } from '@nexus/db';
import { AuthUtils, TokenPayload } from '@nexus/auth-utils';
import { CustomerRole, AdminRole, Permission, AccountStatus } from '@nexus/types';
import { EmailService } from './email.service';
import crypto from 'crypto';

export class AuthService {
  private static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  // ========================================================
  // 1. Customer Registration with Time-Limited Verification Token & Resend Trigger
  // ========================================================
  static async registerCustomer(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) {
    await connectToDatabase();
    const cleanEmail = data.email.toLowerCase().trim();

    const existing = await UserModel.findOne({ email: cleanEmail });
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const passwordHash = await AuthUtils.hashPassword(data.password);

    // Generate secure 64-character verification token + hash
    const rawVerificationToken = crypto.randomBytes(32).toString('hex');
    const emailVerificationTokenHash = this.hashToken(rawVerificationToken);
    const emailVerificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Generate 6-digit backup OTP code (valid for 15 mins)
    const emailOtp = AuthUtils.generateOtp();
    const emailOtpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const user = await UserModel.create({
      email: cleanEmail,
      phone: data.phone,
      passwordHash,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      role: 'customer' as CustomerRole,
      isEmailVerified: false,
      accountStatus: 'PENDING_VERIFICATION',
      emailVerificationTokenHash,
      emailVerificationTokenExpiresAt,
      emailOtp,
      emailOtpExpiresAt,
      lastVerificationEmailSentAt: new Date(),
      addresses: [],
      wishlist: [],
      refreshTokens: [],
    });

    // Dispatch verification email via Resend (with sandbox fallback)
    const dispatchResult = await EmailService.sendVerificationEmail(
      user.email,
      user.firstName,
      rawVerificationToken,
      emailOtp
    );

    return {
      userId: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isEmailVerified: false,
      accountStatus: 'PENDING_VERIFICATION',
      emailDispatched: dispatchResult.success,
      emailProvider: dispatchResult.provider,
      verificationToken: rawVerificationToken,
      otp: emailOtp,
      verificationUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify-email?token=${rawVerificationToken}&email=${encodeURIComponent(user.email)}`,
      message: 'Account created successfully. A verification email has been dispatched. Enter the 6-digit code or use the instant verification link.',
    };
  }

  // ========================================================
  // 2. Email Verification via Link Token
  // ========================================================
  static async verifyEmailToken(token: string) {
    await connectToDatabase();
    if (!token || typeof token !== 'string') {
      throw new Error('Verification token is required.');
    }

    const tokenHash = this.hashToken(token);
    const user = await UserModel.findOne({
      emailVerificationTokenHash: tokenHash,
    });

    if (!user) {
      // Check if user is already verified
      throw new Error('Invalid verification link. It may have already been used or expired.');
    }

    if (user.isEmailVerified && user.accountStatus === 'ACTIVE') {
      return {
        alreadyVerified: true,
        message: 'Your email address is already verified. You may sign in.',
        email: user.email,
      };
    }

    if (user.emailVerificationTokenExpiresAt && user.emailVerificationTokenExpiresAt < new Date()) {
      throw new Error('This verification link has expired. Please request a new verification email.');
    }

    // Activate the customer account
    user.isEmailVerified = true;
    user.accountStatus = 'ACTIVE';
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationTokenExpiresAt = undefined;
    user.emailOtp = undefined;
    user.emailOtpExpiresAt = undefined;
    await user.save();

    // Send Welcome & Account Activation confirmation email
    await EmailService.sendWelcomeActivatedEmail(user.email, user.firstName);

    return {
      success: true,
      alreadyVerified: false,
      message: 'Your email has been verified and your account is now fully active!',
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        accountStatus: 'ACTIVE',
      },
    };
  }

  // ========================================================
  // 3. Email Verification via 6-Digit OTP Code
  // ========================================================
  static async verifyEmailOtp(email: string, otp: string) {
    await connectToDatabase();
    const cleanEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: cleanEmail });
    if (!user) {
      throw new Error('User account not found.');
    }

    if (user.isEmailVerified && user.accountStatus === 'ACTIVE') {
      return { alreadyVerified: true, message: 'Email is already verified.' };
    }

    if (user.emailOtp !== otp || !user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) {
      throw new Error('Invalid or expired 6-digit OTP code.');
    }

    user.isEmailVerified = true;
    user.accountStatus = 'ACTIVE';
    user.emailOtp = undefined;
    user.emailOtpExpiresAt = undefined;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationTokenExpiresAt = undefined;
    await user.save();

    await EmailService.sendWelcomeActivatedEmail(user.email, user.firstName);

    // Issue tokens upon OTP verification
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
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        accountStatus: 'ACTIVE',
      },
    };
  }

  // ========================================================
  // 4. Resend Verification Email (Rate-Limited with 60s Cooldown)
  // ========================================================
  static async resendVerificationEmail(email: string) {
    await connectToDatabase();
    const cleanEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: cleanEmail });

    if (!user) {
      // Generic response to prevent account enumeration
      return {
        success: true,
        message: 'If an unverified account exists with this email, a new verification link has been sent.',
      };
    }

    if (user.isEmailVerified && user.accountStatus === 'ACTIVE') {
      return {
        success: true,
        alreadyVerified: true,
        message: 'This account is already verified. You can sign in immediately.',
      };
    }

    // Rate Limiting: 60-second cooldown
    if (user.lastVerificationEmailSentAt) {
      const diffSeconds = (Date.now() - new Date(user.lastVerificationEmailSentAt).getTime()) / 1000;
      if (diffSeconds < 60) {
        const remaining = Math.ceil(60 - diffSeconds);
        throw new Error(`Please wait ${remaining} seconds before requesting another verification email.`);
      }
    }

    // Generate new token & OTP
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.emailVerificationTokenHash = this.hashToken(rawToken);
    user.emailVerificationTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const newOtp = AuthUtils.generateOtp();
    user.emailOtp = newOtp;
    user.emailOtpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    user.lastVerificationEmailSentAt = new Date();
    await user.save();

    const result = await EmailService.sendVerificationEmail(user.email, user.firstName, rawToken, newOtp);

    return {
      success: true,
      message: 'A fresh verification email and code has been dispatched. Please check your inbox.',
      provider: result.provider,
    };
  }

  // ========================================================
  // 5. Customer Login with Account Status & Email Verification Enforcement
  // ========================================================
  static async loginCustomer(email: string, password: string) {
    await connectToDatabase();
    const cleanEmail = email.toLowerCase().trim();
    let user = await UserModel.findOne({ email: cleanEmail });

    // Preconfigured Demo Account Auto-Provisioning & Guaranteed Verification
    if (cleanEmail === 'customer@demo.com') {
      if (!user) {
        const passwordHash = await AuthUtils.hashPassword('Customer@123');
        user = await UserModel.create({
          email: 'customer@demo.com',
          firstName: 'Demo',
          lastName: 'Customer',
          phone: '+91 98765 43210',
          passwordHash,
          role: 'customer' as CustomerRole,
          isEmailVerified: true,
          accountStatus: 'ACTIVE',
          addresses: [
            {
              label: 'Home',
              fullName: 'Demo Customer',
              phone: '+91 98765 43210',
              addressLine1: '100 Feet Road, Indiranagar',
              city: 'Bengaluru',
              state: 'Karnataka',
              country: 'India',
              pinCode: '560038',
              isDefault: true,
            },
          ],
          wishlist: [],
          refreshTokens: [],
        });
      } else if (!user.isEmailVerified || user.accountStatus !== 'ACTIVE') {
        user.isEmailVerified = true;
        user.accountStatus = 'ACTIVE';
        await user.save();
      }
    }

    if (!user || !user.passwordHash) {
      throw new Error('Invalid email or password.');
    }

    // 1. Check account status: Suspended or Disabled
    if (user.accountStatus === 'SUSPENDED' || user.isBlocked) {
      throw new Error('Your account has been temporarily restricted. Please contact customer support.');
    }
    if (user.accountStatus === 'DISABLED' || user.isActive === false) {
      throw new Error('This account has been deactivated. Please contact customer support.');
    }

    // 2. Verify Password
    const isMatch = await AuthUtils.verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password.');
    }

    // 3. Check Email Verification: Reject unverified accounts
    if (!user.isEmailVerified || user.accountStatus === 'PENDING_VERIFICATION') {
      return {
        requiresVerification: true,
        email: user.email,
        message: 'Your email address has not been verified yet. Please check your inbox to activate your account.',
      };
    }

    // 4. Issue Session Tokens
    const { token: refreshToken, tokenHash, expiresAt } = AuthUtils.generateRefreshToken();
    user.refreshTokens.push({ tokenHash, expiresAt, createdAt: new Date() });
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
      requiresVerification: false,
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        accountStatus: user.accountStatus || 'ACTIVE',
      },
    };
  }

  // ========================================================
  // 6. Forgot Password (Single-Use Token with Generic Enumeration Protection)
  // ========================================================
  static async requestPasswordReset(email: string) {
    await connectToDatabase();
    const cleanEmail = email.toLowerCase().trim();
    const user = await UserModel.findOne({ email: cleanEmail });

    // Prevent account enumeration: return uniform success message even if not found
    if (!user) {
      return {
        success: true,
        message: 'If an account exists with this email address, a password reset link has been dispatched.',
      };
    }

    // Generate single-use reset token (valid for 60 minutes)
    const rawResetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetTokenHash = this.hashToken(rawResetToken);
    user.passwordResetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await EmailService.sendPasswordResetEmail(user.email, user.firstName, rawResetToken);

    return {
      success: true,
      message: 'If an account exists with this email address, a password reset link has been dispatched.',
    };
  }

  // ========================================================
  // 7. Reset Password with Single-Use Token
  // ========================================================
  static async resetPasswordWithToken(token: string, newPassword: string) {
    await connectToDatabase();
    if (!token || typeof token !== 'string') {
      throw new Error('Password reset token is required.');
    }

    if (!newPassword || newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const tokenHash = this.hashToken(token);
    const user = await UserModel.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetTokenExpiresAt: { $gte: new Date() },
    });

    if (!user) {
      throw new Error('Invalid or expired password reset link. Please request a new one.');
    }

    // Hash new password and invalidate token & existing sessions
    const newPasswordHash = await AuthUtils.hashPassword(newPassword);
    user.passwordHash = newPasswordHash;
    user.passwordResetTokenHash = undefined;
    user.passwordResetTokenExpiresAt = undefined;
    user.refreshTokens = []; // Invalidate existing sessions for security
    await user.save();

    // Send security alert
    await EmailService.sendPasswordChangedAlert(user.email, user.firstName);

    return {
      success: true,
      message: 'Your password has been successfully updated. Please sign in with your new credentials.',
    };
  }

  // ========================================================
  // 8. Admin Login with Multi-Tenant Role & Preconfigured Demo Support
  // ========================================================
  static async loginAdmin(email: string, password: string) {
    await connectToDatabase();
    const cleanEmail = email.toLowerCase().trim();
    let admin = await AdminUserModel.findOne({ email: cleanEmail });

    // Preconfigured Demo Admin Accounts Auto-Provisioning & Guaranteed Verification
    if (cleanEmail === 'admin@demo.com') {
      if (!admin) {
        const passwordHash = await AuthUtils.hashPassword('Admin@123');
        admin = await AdminUserModel.create({
          email: 'admin@demo.com',
          passwordHash,
          firstName: 'Platform',
          lastName: 'Admin',
          role: 'admin',
          permissions: [
            'products:read', 'products:write',
            'inventory:read', 'inventory:write',
            'orders:read', 'orders:write', 'orders:refund',
            'customers:read', 'customers:write',
            'finance:read', 'finance:export',
            'promotions:read', 'promotions:write',
            'analytics:read', 'settings:read',
          ],
          isActive: true,
          approvalStatus: 'APPROVED',
          tenantId: 'nexus',
          tenantRole: 'TENANT_ADMIN',
        });
      } else if (!admin.isActive || admin.approvalStatus !== 'APPROVED') {
        admin.isActive = true;
        admin.approvalStatus = 'APPROVED';
        admin.tenantId = admin.tenantId || 'nexus';
        admin.tenantRole = admin.tenantRole || 'TENANT_ADMIN';
        await admin.save();
      }
    } else if (cleanEmail === 'superadmin@demo.com') {
      if (!admin) {
        const passwordHash = await AuthUtils.hashPassword('SuperAdmin@123');
        admin = await AdminUserModel.create({
          email: 'superadmin@demo.com',
          passwordHash,
          firstName: 'Super',
          lastName: 'Executive',
          role: 'superadmin',
          permissions: [
            'products:read', 'products:write', 'products:delete',
            'inventory:read', 'inventory:write',
            'orders:read', 'orders:write', 'orders:refund',
            'customers:read', 'customers:write',
            'finance:read', 'finance:export',
            'promotions:read', 'promotions:write',
            'settings:read', 'settings:write',
            'audit:read',
            'users:read', 'users:write',
            'couriers:read', 'couriers:write', 'couriers:switch',
            'approvals:read', 'approvals:manage',
          ],
          isActive: true,
          approvalStatus: 'APPROVED',
          isOwner: true,
          tenantId: 'nexus',
          tenantRole: 'PLATFORM_SUPER_ADMIN',
        });
      } else if (!admin.isActive || admin.approvalStatus !== 'APPROVED') {
        admin.isActive = true;
        admin.approvalStatus = 'APPROVED';
        admin.isOwner = true;
        admin.tenantId = 'nexus';
        admin.tenantRole = 'PLATFORM_SUPER_ADMIN';
        await admin.save();
      }
    } else if (cleanEmail === 'trends.owner@demo.com') {
      if (!admin) {
        const passwordHash = await AuthUtils.hashPassword('Trends@123');
        admin = await AdminUserModel.create({
          email: 'trends.owner@demo.com',
          passwordHash,
          firstName: 'Trends',
          lastName: 'Owner',
          role: 'admin',
          permissions: [
            'products:read', 'products:write', 'products:delete',
            'inventory:read', 'inventory:write',
            'orders:read', 'orders:write',
            'promotions:read', 'promotions:write',
            'analytics:read', 'users:read', 'users:write',
          ],
          isActive: true,
          approvalStatus: 'APPROVED',
          isOwner: false,
          tenantId: 'trends',
          tenantRole: 'TENANT_OWNER',
        });
      } else if (!admin.isActive || admin.approvalStatus !== 'APPROVED') {
        admin.isActive = true;
        admin.approvalStatus = 'APPROVED';
        admin.tenantId = 'trends';
        admin.tenantRole = 'TENANT_OWNER';
        await admin.save();
      }
    } else if (cleanEmail === 'trends.product@demo.com') {
      if (!admin) {
        const passwordHash = await AuthUtils.hashPassword('Trends@123');
        admin = await AdminUserModel.create({
          email: 'trends.product@demo.com',
          passwordHash,
          firstName: 'Trends',
          lastName: 'ProductManager',
          role: 'product_manager',
          permissions: ['products:read', 'products:write'],
          isActive: true,
          approvalStatus: 'APPROVED',
          isOwner: false,
          tenantId: 'trends',
          tenantRole: 'PRODUCT_MANAGER',
        });
      } else if (!admin.isActive || admin.approvalStatus !== 'APPROVED') {
        admin.isActive = true;
        admin.approvalStatus = 'APPROVED';
        admin.tenantId = 'trends';
        admin.tenantRole = 'PRODUCT_MANAGER';
        await admin.save();
      }
    } else if (cleanEmail === 'fashion.owner@demo.com') {
      if (!admin) {
        const passwordHash = await AuthUtils.hashPassword('Fashion@123');
        admin = await AdminUserModel.create({
          email: 'fashion.owner@demo.com',
          passwordHash,
          firstName: 'Fashion',
          lastName: 'Owner',
          role: 'admin',
          permissions: [
            'products:read', 'products:write', 'products:delete',
            'inventory:read', 'inventory:write',
            'orders:read', 'orders:write',
            'analytics:read',
          ],
          isActive: true,
          approvalStatus: 'APPROVED',
          isOwner: false,
          tenantId: 'fashion-store',
          tenantRole: 'TENANT_OWNER',
        });
      } else if (!admin.isActive || admin.approvalStatus !== 'APPROVED') {
        admin.isActive = true;
        admin.approvalStatus = 'APPROVED';
        admin.tenantId = 'fashion-store';
        admin.tenantRole = 'TENANT_OWNER';
        await admin.save();
      }
    }

    if (!admin || !admin.isActive) {
      throw new Error('Invalid admin credentials.');
    }

    const isMatch = await AuthUtils.verifyPassword(password, admin.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid admin credentials.');
    }

    const tenantId = admin.tenantId || 'nexus';
    const tenantRole = admin.tenantRole || (admin.role === 'superadmin' ? 'PLATFORM_SUPER_ADMIN' : 'TENANT_ADMIN');

    const payload: TokenPayload = {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role as AdminRole,
      permissions: admin.permissions as Permission[],
      tenantId,
      tenantRole,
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
        tenantId,
        tenantRole,
      },
    };
  }
}
