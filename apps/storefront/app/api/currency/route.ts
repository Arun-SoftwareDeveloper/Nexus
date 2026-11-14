import { NextRequest, NextResponse } from 'next/server';
import { CurrencyService, CURRENCY_RATES } from '@nexus/services';
import { SupportedCurrency } from '@nexus/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const amountINR = Number(searchParams.get('amount')) || 1000;
    const target = (searchParams.get('target') || 'INR') as SupportedCurrency;

    const result = CurrencyService.convertFromINR(amountINR, target);

    return NextResponse.json({
      success: true,
      data: {
        converted: result,
        supportedCurrencies: Object.values(CURRENCY_RATES),
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'CURRENCY_CONVERSION_FAILED', message: error.message },
    }, { status: 400 });
  }
}
