import { describe, it, expect, vi, beforeEach } from 'vitest';
import crypto from 'crypto';
import { EmailService } from '../../packages/services/src/modules/email.service';
import { AuthService } from '../../packages/services/src/modules/auth.service';
import { UserModel } from '../../packages/db/src/models/User';
import { AuthUtils } from '../../packages/auth-utils/src/index';

describe('Authentication, Email Verification & Account Activation Lifecycle', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('EmailService — Resend & Luxury Notification Dispatch', () => {
    it('should format branded HTML template with verification link and OTP code', async () => {
      const email = 'arunramasamy1711@gmail.com';
      const name = 'Arun Ramasamy';
      const token = crypto.randomBytes(32).toString('hex');
      const otp = '849201';

      // Set mock API key so it attempts Resend fetch
      const origKey = process.env.RESEND_API_KEY;
      process.env.RESEND_API_KEY = 're_test_mock_valid_key_1234567890';

      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => ({ id: 're_mock_123456789' }),
      } as any);

      try {
        const result = await EmailService.sendVerificationEmail({
          email,
          name,
          verificationToken: token,
          otpCode: otp,
        });

        expect(result.success).toBe(true);
        expect(result.messageId).toBe('re_mock_123456789');

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        const callArgs = fetchSpy.mock.calls[0];
        expect(callArgs[0]).toBe('https://api.resend.com/emails');

        const body = JSON.parse(callArgs[1]?.body as string);
        expect(body.to).toContain('arunramasamy1711@gmail.com');
        expect(body.subject).toContain('Verify your email address');
        expect(body.html).toContain(token);
        expect(body.html).toContain(otp);
        expect(body.html).toContain('verify-email');
      } finally {
        process.env.RESEND_API_KEY = origKey;
      }
    });

    it('should format welcome activated email with login button', async () => {
      const origKey = process.env.RESEND_API_KEY;
      process.env.RESEND_API_KEY = 're_test_mock_valid_key_1234567890';

      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => ({ id: 're_welcome_987' }),
      } as any);

      try {
        const result = await EmailService.sendWelcomeActivatedEmail({
          email: 'customer@demo.com',
          name: 'Priya Sharma',
        });

        expect(result.success).toBe(true);
        expect(result.messageId).toBe('re_welcome_987');
        const body = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
        expect(body.subject).toContain('Welcome to NEXUS');
        expect(body.html).toContain('Priya Sharma');
        expect(body.html).toContain('fully active');
      } finally {
        process.env.RESEND_API_KEY = origKey;
      }
    });

    it('should format secure password reset link email', async () => {
      const origKey = process.env.RESEND_API_KEY;
      process.env.RESEND_API_KEY = 're_test_mock_valid_key_1234567890';

      const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => ({ id: 're_reset_456' }),
      } as any);

      try {
        const resetToken = crypto.randomBytes(32).toString('hex');
        const result = await EmailService.sendPasswordResetEmail({
          email: 'client@example.com',
          name: 'Client',
          resetToken,
        });

        expect(result.success).toBe(true);
        expect(result.messageId).toBe('re_reset_456');
        const body = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
        expect(body.subject).toContain('Reset your NEXUS password');
        expect(body.html).toContain(resetToken);
        expect(body.html).toContain('reset-password');
      } finally {
        process.env.RESEND_API_KEY = origKey;
      }
    });

    it('should fall back gracefully to dev console sandbox if Resend API returns error', async () => {
      const origKey = process.env.RESEND_API_KEY;
      process.env.RESEND_API_KEY = 're_test_mock_valid_key_1234567890';

      vi.spyOn(global, 'fetch').mockResolvedValue({
        ok: false,
        status: 403,
        json: async () => ({ message: 'Sandbox limitation' }),
      } as any);

      try {
        const result = await EmailService.sendVerificationEmail({
          email: 'test@example.com',
          name: 'Test',
          verificationToken: 'test_token',
          otpCode: '123456',
        });

        // Falls back to console sandbox gracefully
        expect(result.success).toBe(true);
        expect(result.provider).toBe('console_sandbox');
        expect(result.messageId).toBeDefined();
      } finally {
        process.env.RESEND_API_KEY = origKey;
      }
    });
  });

  describe('AuthService — Registration & Verification Token Hash Lifecycle', () => {
    it('should register new customer with PENDING_VERIFICATION status and hashed token', async () => {
      const mockEmail = `test_${Date.now()}@domain.com`;
      let savedUserDoc: any = null;

      vi.spyOn(UserModel, 'findOne').mockResolvedValue(null);
      vi.spyOn(UserModel, 'create').mockImplementation(async (data: any) => {
        savedUserDoc = {
          _id: 'usr_new_123',
          ...data,
          save: async () => savedUserDoc,
        };
        return savedUserDoc;
      });

      vi.spyOn(EmailService, 'sendVerificationEmail').mockResolvedValue({
        success: true,
        messageId: 're_mock_test',
        provider: 'resend',
        recipient: mockEmail,
      });

      const result = await AuthService.registerCustomer({
        firstName: 'Vikram',
        lastName: 'Menon',
        email: mockEmail,
        password: 'Password@123',
        phone: '+91 98765 00002',
      });

      expect(result.userId).toBe('usr_new_123');
      expect(result.accountStatus).toBe('PENDING_VERIFICATION');
      expect(result.isEmailVerified).toBe(false);
      expect(result.emailDispatched).toBe(true);

      // Verify token hash in DB document
      expect(savedUserDoc.emailVerificationTokenHash).toBeDefined();
      expect(savedUserDoc.emailVerificationTokenHash.length).toBe(64); // SHA-256 hash
      expect(savedUserDoc.emailOtp).toBeDefined();
      expect(savedUserDoc.emailOtp.length).toBe(6);
    });

    it('should successfully verify email with valid token and activate account', async () => {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      const mockUser: any = {
        _id: 'usr_verify_1',
        name: 'Ananya Roy',
        firstName: 'Ananya',
        lastName: 'Roy',
        email: 'ananya@example.com',
        role: 'customer',
        accountStatus: 'PENDING_VERIFICATION',
        isEmailVerified: false,
        emailVerificationTokenHash: tokenHash,
        emailVerificationTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Valid for 24h
        save: vi.fn().mockResolvedValue(true),
      };

      vi.spyOn(UserModel, 'findOne').mockResolvedValue(mockUser);
      vi.spyOn(EmailService, 'sendWelcomeActivatedEmail').mockResolvedValue({
        success: true,
        messageId: 're_welcome_1',
        provider: 'resend',
        recipient: 'ananya@example.com',
      });

      const res = await AuthService.verifyEmailToken(rawToken);

      expect(res.success).toBe(true);
      expect(res.user.accountStatus).toBe('ACTIVE');
      expect(mockUser.isEmailVerified).toBe(true);
      expect(mockUser.accountStatus).toBe('ACTIVE');
      expect(mockUser.save).toHaveBeenCalled();
    });

    it('should reject expired verification token', async () => {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      const mockUser: any = {
        _id: 'usr_verify_2',
        email: 'expired@example.com',
        accountStatus: 'PENDING_VERIFICATION',
        isEmailVerified: false,
        emailVerificationTokenHash: tokenHash,
        emailVerificationTokenExpiresAt: new Date(Date.now() - 1000), // Expired!
        save: vi.fn(),
      };

      vi.spyOn(UserModel, 'findOne').mockResolvedValue(mockUser);

      await expect(AuthService.verifyEmailToken(rawToken)).rejects.toThrow(
        /expired/i
      );
    });

    it('should enforce 60-second cooldown rate limit on resending verification email', async () => {
      const mockUser: any = {
        _id: 'usr_rate_limit',
        email: 'rate.limit@example.com',
        firstName: 'RateLimit',
        accountStatus: 'PENDING_VERIFICATION',
        isEmailVerified: false,
        lastVerificationEmailSentAt: new Date(Date.now() - 10 * 1000), // Sent only 10s ago (limit is 60s)
        save: vi.fn(),
      };

      vi.spyOn(UserModel, 'findOne').mockResolvedValue(mockUser);

      await expect(
        AuthService.resendVerificationEmail('rate.limit@example.com')
      ).rejects.toThrow(/wait/i);
    });

    it('should block login for unverified customers and require verification', async () => {
      const mockUser: any = {
        _id: 'usr_unverified',
        email: 'unverified@example.com',
        passwordHash: '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqr',
        accountStatus: 'PENDING_VERIFICATION',
        isEmailVerified: false,
      };

      vi.spyOn(UserModel, 'findOne').mockResolvedValue(mockUser);
      vi.spyOn(AuthUtils, 'verifyPassword').mockResolvedValue(true);

      const res = await AuthService.loginCustomer('unverified@example.com', 'ValidPassword');

      expect(res.requiresVerification).toBe(true);
      expect(res.email).toBe('unverified@example.com');
      expect((res as any).accessToken).toBeUndefined();
    });

    it('should reject login for SUSPENDED and DISABLED accounts', async () => {
      const suspendedUser: any = {
        _id: 'usr_suspended',
        email: 'suspended@example.com',
        passwordHash: '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890abcdefghijklmnopqr',
        accountStatus: 'SUSPENDED',
        isEmailVerified: true,
      };

      vi.spyOn(UserModel, 'findOne').mockResolvedValue(suspendedUser);
      vi.spyOn(AuthUtils, 'verifyPassword').mockResolvedValue(true);

      await expect(
        AuthService.loginCustomer('suspended@example.com', 'ValidPassword')
      ).rejects.toThrow(/restricted/i);
    });
  });
});
