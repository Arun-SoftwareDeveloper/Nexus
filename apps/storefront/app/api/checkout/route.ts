import { NextRequest, NextResponse } from 'next/server';
import { CheckoutService } from '@nexus/services';
import { checkoutInitiateSchema, paymentVerifySchema } from '@nexus/validators';

export async function POST(req: NextRequest) {
  try {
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
    const cartId = body.cartId;
    if (!cartId) throw new Error('Cart ID is required to initiate checkout.');

    const result = await CheckoutService.initiateOrder({
      cartId,
      shippingAddress: validated.shippingAddress,
      billingAddress: validated.billingAddress,
      paymentMethod: validated.paymentMethod,
      guestEmail: validated.guestEmail,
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
