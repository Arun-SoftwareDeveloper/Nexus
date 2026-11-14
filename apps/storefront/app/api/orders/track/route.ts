import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel } from '@nexus/db';

export async function POST(req: NextRequest) {
  try {
    const { orderNumber, email } = await req.json();

    if (!orderNumber || !email) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Order number and customer email are required.' },
      }, { status: 400 });
    }

    await connectToDatabase();
    const order = (await OrderModel.findOne({
      orderNumber: orderNumber.trim().toUpperCase(),
    }).populate('userId', 'email').lean()) as any;

    if (!order) {
      return NextResponse.json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'No matching order found.' },
      }, { status: 404 });
    }

    // Verify email matches either guestEmail, user email, or billing address email
    const orderEmail = order.guestEmail || (order.userId as any)?.email || order.shippingAddress?.email;
    const inputEmail = email.trim().toLowerCase();

    // If orderEmail is defined, check match
    if (orderEmail && orderEmail.toLowerCase() !== inputEmail) {
      return NextResponse.json({
        success: false,
        error: { code: 'MISMATCH', message: 'Email does not match the order records.' },
      }, { status: 403 });
    }

    return NextResponse.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
        itemsCount: order.items.length,
        grandTotal: order.grandTotal,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        awbCode: order.awbCode,
        courierName: order.courierName,
        estimatedDelivery: order.estimatedDelivery,
        statusHistory: order.statusHistory,
        shippingAddress: {
          city: order.shippingAddress?.city,
          state: order.shippingAddress?.state,
          pinCode: order.shippingAddress?.pinCode,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
