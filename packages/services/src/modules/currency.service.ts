import { SupportedCurrency, CurrencyRate } from '@nexus/types';

export const CURRENCY_RATES: Record<SupportedCurrency, CurrencyRate> = {
  INR: { code: 'INR', symbol: '₹', rateAgainstINR: 1.0 },
  USD: { code: 'USD', symbol: '$', rateAgainstINR: 0.012 }, // ~83.3 INR
  EUR: { code: 'EUR', symbol: '€', rateAgainstINR: 0.011 }, // ~90.9 INR
  GBP: { code: 'GBP', symbol: '£', rateAgainstINR: 0.0095 }, // ~105.2 INR
  AED: { code: 'AED', symbol: 'AED ', rateAgainstINR: 0.044 }, // ~22.7 INR
};

export class CurrencyService {
  static convertFromINR(amountINR: number, target: SupportedCurrency): {
    amount: number;
    formatted: string;
    symbol: string;
    code: SupportedCurrency;
  } {
    const rateInfo = CURRENCY_RATES[target] || CURRENCY_RATES.INR;
    const converted = amountINR * rateInfo.rateAgainstINR;
    const rounded = target === 'INR' ? Math.round(converted) : Number(converted.toFixed(2));

    return {
      amount: rounded,
      formatted: `${rateInfo.symbol}${rounded.toLocaleString()}`,
      symbol: rateInfo.symbol,
      code: target,
    };
  }
}
