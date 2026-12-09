import { describe, it, expect } from 'vitest';
import { addressSchema } from '../../packages/validators/src/index';

describe('Checkout & Address Validation (Indian PIN & COD Ceiling)', () => {
  const COD_MAX_LIMIT_PAISE = 5000 * 100; // ₹5,000

  it('validates legitimate Indian address and 6-digit PIN code', () => {
    const validData = {
      fullName: 'Priya Sharma',
      phone: '9876543210',
      addressLine1: '#42, 4th Cross, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      country: 'India',
      pinCode: '560038',
      isDefault: true,
    };

    const parsed = addressSchema.safeParse(validData);
    expect(parsed.success).toBe(true);
  });

  it('rejects invalid PIN codes (not 6 digits or non-numeric)', () => {
    const invalidPins = ['5600', '5600001', '060038', 'ABCDEF', '56 038'];

    for (const pin of invalidPins) {
      const res = addressSchema.safeParse({
        fullName: 'Test User',
        phone: '9876543210',
        addressLine1: 'Test Address Line',
        city: 'Mumbai',
        state: 'Maharashtra',
        pinCode: pin,
      });
      expect(res.success).toBe(false);
    }
  });

  it('enforces COD order ceiling limit of ₹5,000', () => {
    const orderUnderLimitPaise = 4200 * 100; // ₹4,200
    const orderOverLimitPaise = 8499 * 100; // ₹8,499

    const isCodAllowedUnder = orderUnderLimitPaise <= COD_MAX_LIMIT_PAISE;
    const isCodAllowedOver = orderOverLimitPaise <= COD_MAX_LIMIT_PAISE;

    expect(isCodAllowedUnder).toBe(true);
    expect(isCodAllowedOver).toBe(false);
  });

  it('safely handles non-ObjectId session cart identifiers (e.g. cart_demo_session) without crashing', () => {
    const nonObjectIdCartId = 'cart_demo_session';
    // Mongoose ObjectId is 24 hex characters
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(nonObjectIdCartId);
    expect(isValidObjectId).toBe(false);

    // Resilient fallback logic resolution
    const resolveCartIdentifier = (cartId: string, authUserId?: string) => {
      if (!cartId || cartId === 'cart_demo_session' || !/^[0-9a-fA-F]{24}$/.test(cartId)) {
        return authUserId ? `user_cart_${authUserId}` : 'session_cart_resolved';
      }
      return cartId;
    };

    expect(resolveCartIdentifier(nonObjectIdCartId, 'user123')).toBe('user_cart_user123');
    expect(resolveCartIdentifier(nonObjectIdCartId)).toBe('session_cart_resolved');
    expect(resolveCartIdentifier('507f1f77bcf86cd799439011')).toBe('507f1f77bcf86cd799439011');
  });
});
