import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '@nexus/config';
import { AdminRole, CustomerRole, Permission } from '@nexus/types';

export interface TokenPayload {
  sub: string; // User ID
  email: string;
  role: CustomerRole | AdminRole;
  permissions?: Permission[];
}

export class AuthUtils {
  // Password Hashing with securely configured bcrypt
  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(12);
    return bcrypt.hash(password, salt);
  }

  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  // JWT Access Token Generation
  static generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, config.auth.jwtAccessSecret, {
      expiresIn: '15m',
      issuer: 'nexus-auth',
      audience: 'nexus-api',
    });
  }

  // Refresh Token Generation (Opaque 256-bit token + Hash for DB)
  static generateRefreshToken(): { token: string; tokenHash: string; expiresAt: Date } {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    return { token, tokenHash, expiresAt };
  }

  static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  // Verify Access Token
  static verifyAccessToken(token: string): TokenPayload | null {
    try {
      return jwt.verify(token, config.auth.jwtAccessSecret, {
        issuer: 'nexus-auth',
        audience: 'nexus-api',
      }) as TokenPayload;
    } catch {
      return null;
    }
  }

  // OTP Generation (6 digits)
  static generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  // Cookie Options
  static getCookieConfig(isRefreshToken = false) {
    return {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'strict' as const,
      path: isRefreshToken ? '/api/auth' : '/',
      maxAge: isRefreshToken ? 7 * 24 * 60 * 60 : 15 * 60, // in seconds
    };
  }
}
