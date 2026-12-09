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

    const { searchParams } = new URL(req.url);
    const limit = Number(searchParams.get('limit')) || 12;

    const items = await UserDataService.getRecentlyViewed(authUser.sub, limit);
    return NextResponse.json({ success: true, data: items });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'RECENTLY_VIEWED_FAILED', message: error.message } },
      { status: 500 }
    );
  }
}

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
    const { productId } = body;
    if (!productId) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'productId is required.' } },
        { status: 400 }
      );
    }

    await UserDataService.recordRecentlyViewed(authUser.sub, productId);
    return NextResponse.json({ success: true, message: 'View recorded.' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'RECORD_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
