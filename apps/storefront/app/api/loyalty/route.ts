import { NextRequest, NextResponse } from 'next/server';
import { LoyaltyService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || '6735a123f456'; // Default demo customer

    const account = await LoyaltyService.getOrCreateAccount(userId);

    return NextResponse.json({
      success: true,
      data: account,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'LOYALTY_FETCH_FAILED', message: error.message },
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, pointsToRedeem } = await req.json();

    if (!userId || !pointsToRedeem) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'User ID and points are required' },
      }, { status: 400 });
    }

    const result = await LoyaltyService.redeemPoints(userId, Number(pointsToRedeem));

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'POINTS_REDEEM_FAILED', message: error.message },
    }, { status: 400 });
  }
}
