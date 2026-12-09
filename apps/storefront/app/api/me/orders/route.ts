import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const orders = await UserDataService.getUserOrders(authUser.sub);
    return NextResponse.json({ success: true, data: orders, count: orders.length });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'ORDERS_FETCH_FAILED', message: error.message } },
      { status: 500 }
    );
  }
}
