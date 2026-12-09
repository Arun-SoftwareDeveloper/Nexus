import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { code } = body;
    if (!code) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Coupon code is required.' } },
        { status: 400 }
      );
    }

    const cart = await UserDataService.applyCouponToCart(authUser.sub, code);
    return NextResponse.json({
      success: true,
      data: cart,
      message: `Coupon ${code.toUpperCase()} successfully applied.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'COUPON_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
