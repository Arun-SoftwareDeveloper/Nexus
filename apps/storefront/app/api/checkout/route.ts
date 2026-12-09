import { NextRequest, NextResponse } from 'next/server';
import { CheckoutService, UserDataService, CartService } from '@nexus/services';
import { checkoutInitiateSchema, paymentVerifySchema } from '@nexus/validators';
import { AuthUtils } from '@nexus/auth-utils';
import { enforceRateLimit } from '@/lib/rate-limit';
import mongoose from 'mongoose';

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await enforceRateLimit(req, 'checkout', 25, 60);
    if (rateLimited) return rateLimited;
    const authUser = await AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();

    // Check if verification or initiation
    if (body.razorpaySignature) {
      const validated = paymentVerifySchema.parse(body);
      const result = await CheckoutService.verifyPayment(validated);
      return NextResponse.json({
        success: true,
        data: result,
      });
    }

    const validated = checkoutInitiateSchema.parse(body);
    let cartId = body.cartId;

    // Resolve cartId if missing, or if placeholder 'cart_demo_session', or invalid ObjectId
    if (!cartId || cartId === 'cart_demo_session' || !mongoose.isValidObjectId(cartId)) {
      if (authUser?.userId) {
        const userCart = await UserDataService.getOrCreateUserCart(authUser.userId);
        cartId = userCart._id.toString();
      } else {
        const sessionId = req.headers.get('x-session-id') || req.cookies.get('nexus_session_id')?.value || 'cart_demo_session';
        const sessionCart = await CartService.getOrCreateCart(undefined, sessionId);
        cartId = sessionCart._id.toString();
      }
    }

    if (!cartId) throw new Error('Cart ID is required to initiate checkout.');

    const idempotencyKey =
      req.headers.get('idempotency-key') ||
      (typeof body.idempotencyKey === 'string' ? body.idempotencyKey : undefined);

    const result = await CheckoutService.initiateOrder({
      cartId,
      shippingAddress: validated.shippingAddress,
      billingAddress: validated.billingAddress,
      paymentMethod: validated.paymentMethod,
      userId: authUser?.userId,
      guestEmail: validated.guestEmail || (authUser ? undefined : 'guest@example.com'),
      idempotencyKey,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'CHECKOUT_FAILED',
          message: error.message || 'Unable to process checkout request',
        },
      },
      { status: 400 }
    );
  }
}
