import { describe, it, expect } from 'vitest';
import { AuthUtils } from '../../packages/auth-utils/src/index';

describe('AuthUtils — Security & Token Lifecycle', () => {
  it('should hash password and verify successfully', async () => {
    const raw = 'SuperSecureP@ssw0rd2026';
    const hash = await AuthUtils.hashPassword(raw);

    expect(hash).not.toBe(raw);
    expect(hash).toMatch(/^\$2[aby]\$/); // bcrypt hash format

    const isMatch = await AuthUtils.verifyPassword(raw, hash);
    expect(isMatch).toBe(true);

    const isWrong = await AuthUtils.verifyPassword('WrongPassword', hash);
    expect(isWrong).toBe(false);
  });

  it('should generate valid JWT access token and verify payload', () => {
    const payload = {
      sub: 'usr_123456',
      email: 'priya@example.com',
      role: 'customer' as const,
    };

    const token = AuthUtils.generateAccessToken(payload);
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');

    const decoded = AuthUtils.verifyAccessToken(token);
    expect(decoded).not.toBeNull();
    expect(decoded?.sub).toBe(payload.sub);
    expect(decoded?.email).toBe(payload.email);
    expect(decoded?.role).toBe(payload.role);
  });

  it('should return null for tampered access token', () => {
    const token = AuthUtils.generateAccessToken({
      sub: 'usr_admin',
      email: 'admin@nexus.com',
      role: 'superadmin' as any,
    });

    const tampered = token.slice(0, -5) + 'abcde';
    const decoded = AuthUtils.verifyAccessToken(tampered);
    expect(decoded).toBeNull();
  });

  it('should generate high-entropy refresh token and sha256 hash', () => {
    const { token, tokenHash, expiresAt } = AuthUtils.generateRefreshToken();

    expect(token.length).toBe(64); // 32 bytes hex
    expect(tokenHash.length).toBe(64); // SHA-256 hex
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now() + 6 * 24 * 60 * 60 * 1000);
  });

  it('should generate valid 6-digit numeric OTP', () => {
    const otp = AuthUtils.generateOtp();
    expect(otp.length).toBe(6);
    expect(/^\d{6}$/.test(otp)).toBe(true);
  });
});
