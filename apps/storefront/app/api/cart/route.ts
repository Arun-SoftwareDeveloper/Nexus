import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { CartService, UserDataService } from '@nexus/services';
import { addToCartSchema } from '@nexus/validators';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (authUser) {
      const cart = await UserDataService.getOrCreateUserCart(authUser.sub);
      return NextResponse.json({ success: true, data: cart });
    }

    const sessionId = req.headers.get('x-session-id') || req.cookies.get('nexus_session_id')?.value || 'cart_demo_session';
    const cart = await CartService.getOrCreateCart(undefined, sessionId);

    return NextResponse.json({
      success: true,
      data: cart,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CART_GET_FAILED',
          message: error.message || 'Unable to fetch cart',
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();

    if (authUser) {
      const { productId, variantId, quantity } = body;
      const cart = await UserDataService.addItemToCart(authUser.sub, {
        productId,
        variantId,
        quantity: Number(quantity) || 1,
      });
      return NextResponse.json({ success: true, data: cart });
    }

    const sessionId = req.headers.get('x-session-id') || req.cookies.get('nexus_session_id')?.value || 'cart_demo_session';
    const productId = body.productId;
    if (!productId) {
      return NextResponse.json(
        { success: false, error: { code: 'CART_ADD_FAILED', message: 'Product ID is required' } },
        { status: 400 }
      );
    }

    const cart = await CartService.getOrCreateCart(undefined, sessionId);
    const updated = await CartService.addItem(cart._id.toString(), {
      productId: String(productId),
      variantId: body.variantId ? String(body.variantId) : '',
      quantity: Math.max(1, Math.min(10, Number(body.quantity) || 1)),
    });

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CART_ADD_FAILED',
          message: error.message || 'Unable to add item to cart',
        },
      },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();
    const { variantId, quantity } = body;

    if (authUser) {
      const cart = await UserDataService.updateCartItemQuantity(authUser.sub, variantId, Number(quantity));
      return NextResponse.json({ success: true, data: cart });
    }

    const sessionId = req.headers.get('x-session-id') || req.cookies.get('nexus_session_id')?.value || 'cart_demo_session';
    const cart = await CartService.getOrCreateCart(undefined, sessionId);
    const updated = await CartService.updateItemQuantity(cart._id.toString(), variantId, Number(quantity));
    return NextResponse.json({ success: true, data: updated });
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
    const { searchParams } = new URL(req.url);
    const clearAll = searchParams.get('clear') === 'true';
    const variantId = searchParams.get('variantId');

    if (authUser) {
      if (clearAll) {
        const cart = await UserDataService.clearCart(authUser.sub);
        return NextResponse.json({ success: true, data: cart });
      }
      if (variantId) {
        const cart = await UserDataService.removeCartItem(authUser.sub, variantId);
        return NextResponse.json({ success: true, data: cart });
      }
    }

    const sessionId = req.headers.get('x-session-id') || req.cookies.get('nexus_session_id')?.value || 'cart_demo_session';
    const cart = await CartService.getOrCreateCart(undefined, sessionId);
    if (variantId) {
      const updated = await CartService.removeItem(cart._id.toString(), variantId);
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: true, data: cart });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'CART_DELETE_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
