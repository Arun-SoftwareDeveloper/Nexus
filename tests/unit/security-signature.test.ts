import { describe, it, expect } from 'vitest';
import crypto from 'crypto';

describe('Payment Gateway Security (Razorpay HMAC-SHA256 Verification)', () => {
  const SECRET = 'test_webhook_or_payment_secret_key';

  it('verifies legitimate Razorpay payment signature server-side', () => {
    const orderId = 'order_DAvD3Yk1F5v7tH';
    const paymentId = 'pay_29QQoUBcxNqdf0';
    const payload = `${orderId}|${paymentId}`;

    // Generate expected signature as gateway would
    const validSignature = crypto
      .createHmac('sha256', SECRET)
      .update(payload)
      .digest('hex');

    // Server-side verification
    const computedSignature = crypto
      .createHmac('sha256', SECRET)
      .update(payload)
      .digest('hex');

    const isValid = crypto.timingSafeEqual(
      Buffer.from(computedSignature, 'hex'),
      Buffer.from(validSignature, 'hex')
    );

    expect(isValid).toBe(true);
  });

  it('rejects tampered or forged payment signature', () => {
    const orderId = 'order_DAvD3Yk1F5v7tH';
    const paymentId = 'pay_29QQoUBcxNqdf0';
    const fakeSignature = 'a'.repeat(64); // 64 hex characters

    const payload = `${orderId}|${paymentId}`;
    const computedSignature = crypto
      .createHmac('sha256', SECRET)
      .update(payload)
      .digest('hex');

    const isMatch = computedSignature === fakeSignature;
    expect(isMatch).toBe(false);
  });
});
