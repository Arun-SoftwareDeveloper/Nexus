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

    const cart = await UserDataService.getOrCreateUserCart(authUser.sub);
    return NextResponse.json({ success: true, data: cart });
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
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required to modify shopping bag' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId, variantId, quantity } = body;
    if (!productId || !variantId || !quantity) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'productId, variantId, and quantity are required.' } },
        { status: 400 }
      );
    }

    const cart = await UserDataService.addItemToCart(authUser.sub, {
      productId,
      variantId,
      quantity: Number(quantity),
    });

    return NextResponse.json({ success: true, data: cart });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'CART_ADD_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { variantId, quantity } = body;
    if (!variantId || quantity === undefined) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'variantId and quantity are required.' } },
        { status: 400 }
      );
    }

    const cart = await UserDataService.updateCartItemQuantity(authUser.sub, variantId, Number(quantity));
    return NextResponse.json({ success: true, data: cart });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'CART_UPDATE_FAILED', message: error.message } },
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
      const cart = await UserDataService.clearCart(authUser.sub);
      return NextResponse.json({ success: true, data: cart });
    }

    let variantId = searchParams.get('variantId');
    if (!variantId) {
      try {
        const body = await req.json();
        variantId = body?.variantId;
      } catch {
        // no body
      }
    }

    if (!variantId) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'variantId or clear parameter required.' } },
        { status: 400 }
      );
    }

    const cart = await UserDataService.removeCartItem(authUser.sub, variantId);
    return NextResponse.json({ success: true, data: cart });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'CART_REMOVE_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
