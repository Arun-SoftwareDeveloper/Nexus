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
  tenantId?: string;
  tenantSlug?: string;
  tenantRole?: string;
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

  // OTP Generation (6 digits, cryptographically secure)
  static generateOtp(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }

  // Extract Token from Header or Cookies
  static extractToken(req: any): string | null {
    try {
      // 1. Authorization header: Bearer <token>
      const authHeader = req.headers?.get ? req.headers.get('authorization') : req.headers?.authorization;
      if (authHeader && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        if (token) return token;
      }

      // 2. NextRequest cookies
      if (req.cookies && typeof req.cookies.get === 'function') {
        const cookie = req.cookies.get('accessToken') || req.cookies.get('token') || req.cookies.get('nexus_token');
        if (cookie?.value) return cookie.value;
      }

      // 3. Raw cookie header
      const rawCookie = req.headers?.get ? req.headers.get('cookie') : req.headers?.cookie;
      if (rawCookie && typeof rawCookie === 'string') {
        const match = rawCookie.match(/(?:accessToken|token|nexus_token)=([^;]+)/);
        if (match && match[1]) return decodeURIComponent(match[1]);
      }
    } catch {
      return null;
    }
    return null;
  }

  // Get Authenticated User from Request
  static getAuthenticatedUser(req: any): (TokenPayload & { userId: string }) | null {
    const token = this.extractToken(req);
    if (!token) return null;
    const decoded = this.verifyAccessToken(token);
    if (!decoded) return null;
    return {
      ...decoded,
      userId: decoded.sub,
    };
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
