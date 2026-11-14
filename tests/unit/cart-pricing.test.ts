import { describe, it, expect } from 'vitest';

describe('Commerce & Cart Calculations (Paise Math & GST)', () => {
  const FREE_SHIPPING_THRESHOLD_PAISE = 999 * 100; // ₹999.00 = 99900 paise
  const WITHIN_STATE_FEE_PAISE = 49 * 100; // ₹49.00 = 4900 paise
  const OTHER_STATE_FEE_PAISE = 99 * 100; // ₹99.00 = 9900 paise

  it('calculates shipping correctly below free threshold for within-state', () => {
    const subtotalPaise = 850 * 100; // ₹850
    const isWithinState = true;

    const shippingFee =
      subtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE
        ? 0
        : isWithinState
          ? WITHIN_STATE_FEE_PAISE
          : OTHER_STATE_FEE_PAISE;

    expect(shippingFee).toBe(4900); // ₹49
  });

  it('calculates shipping correctly below free threshold for other state', () => {
    const subtotalPaise = 750 * 100; // ₹750
    const isWithinState = false;

    const shippingFee =
      subtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE
        ? 0
        : isWithinState
          ? WITHIN_STATE_FEE_PAISE
          : OTHER_STATE_FEE_PAISE;

    expect(shippingFee).toBe(9900); // ₹99
  });

  it('awards free shipping when subtotal equals or exceeds ₹999 threshold', () => {
    const subtotalPaise = 1200 * 100; // ₹1,200
    const shippingFee = subtotalPaise >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : 9900;

    expect(shippingFee).toBe(0);
  });

  it('calculates percentage coupon with maximum cap correctly', () => {
    const subtotalPaise = 8499 * 100; // ₹8,499 = 849900 paise
    const couponPercentage = 10; // 10%
    const maxDiscountPaise = 850 * 100; // Cap at ₹850

    const rawDiscount = Math.round((subtotalPaise * couponPercentage) / 100);
    const finalDiscount = Math.min(rawDiscount, maxDiscountPaise);

    expect(rawDiscount).toBe(84990); // ₹849.90 rounded
    expect(finalDiscount).toBe(84990); // within ₹850 cap
  });

  it('extracts GST accurately from retail price without floating point drift', () => {
    // ₹8,499 retail inclusive of 12% GST
    // Formula: GST = Gross - (Gross / 1.12)
    const grossPaise = 849900;
    const netPaise = Math.round(grossPaise / 1.12);
    const gstPaise = grossPaise - netPaise;

    expect(netPaise + gstPaise).toBe(grossPaise);
    expect(gstPaise).toBe(91061); // ₹910.61 GST
  });
});
