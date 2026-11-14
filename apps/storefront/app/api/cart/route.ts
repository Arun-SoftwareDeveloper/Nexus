import { NextRequest, NextResponse } from 'next/server';
import { CartService } from '@nexus/services';
import { addToCartSchema } from '@nexus/validators';

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.headers.get('x-session-id') || 'guest_session_default';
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
    const sessionId = req.headers.get('x-session-id') || 'guest_session_default';
    const body = await req.json();
    const validated = addToCartSchema.parse(body);

    const cart = await CartService.getOrCreateCart(undefined, sessionId);
    const updated = await CartService.addItem(cart._id.toString(), validated);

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
