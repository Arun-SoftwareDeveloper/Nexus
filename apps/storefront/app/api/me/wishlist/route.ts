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

    const items = await UserDataService.getWishlist(authUser.sub);
    return NextResponse.json({
      success: true,
      data: items,
      count: items.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required to save items to wishlist' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId } = body;
    if (!productId) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Product ID is required.' } },
        { status: 400 }
      );
    }

    const result = await UserDataService.addToWishlist(authUser.sub, productId);
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'WISHLIST_ADD_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const clearAll = searchParams.get('clear') === 'true';

    if (clearAll) {
      const res = await UserDataService.clearWishlist(authUser.sub);
      return NextResponse.json({ success: true, data: res });
    }

    let productId = searchParams.get('productId');
    if (!productId) {
      try {
        const body = await req.json();
        productId = body?.productId;
      } catch {
        // no body
      }
    }

    if (!productId) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Product ID or clear parameter required.' } },
        { status: 400 }
      );
    }

    const result = await UserDataService.removeFromWishlist(authUser.sub, productId);
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'WISHLIST_REMOVE_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
