import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ProductModel } from '@nexus/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    await connectToDatabase();

    const order = await OrderModel.findOne({ orderNumber }).lean();
    if (!order) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: order });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const { action, reason } = await req.json();

    await connectToDatabase();
    const order = await OrderModel.findOne({ orderNumber });
    if (!order) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: 'Order not found' } }, { status: 404 });
    }

    if (action === 'cancel') {
      if (order.status !== 'pending' && order.status !== 'confirmed') {
        return NextResponse.json({ success: false, error: { code: 'NOT_ELIGIBLE', message: 'This order cannot be cancelled as it is already being processed.' } }, { status: 400 });
      }

      order.status = 'cancelled';
      order.cancelledAt = new Date();
      order.cancellationReason = reason || 'Cancelled by customer';
      order.statusHistory.push({
        status: 'cancelled',
        timestamp: new Date(),
        actorType: 'customer',
        reason: order.cancellationReason,
      });

      // Restore inventory back to product variants
      for (const item of order.items) {
        if (item.productId && item.sku) {
          await ProductModel.updateOne(
            { _id: item.productId, 'variants.sku': item.sku },
            { $inc: { 'variants.$.stock': item.quantity, totalSold: -item.quantity } }
          );
        }
      }

      await order.save();
      return NextResponse.json({ success: true, data: order });
    }

    if (action === 'return') {
      if (order.status !== 'delivered') {
        return NextResponse.json({ success: false, error: { code: 'NOT_ELIGIBLE', message: 'Only delivered orders are eligible for return.' } }, { status: 400 });
      }

      order.status = 'return_requested';
      order.statusHistory.push({
        status: 'return_requested',
        timestamp: new Date(),
        actorType: 'customer',
        reason: reason || 'Return requested by customer',
      });

      await order.save();
      return NextResponse.json({ success: true, data: order });
    }

    return NextResponse.json({ success: false, error: { code: 'INVALID_ACTION', message: 'Unrecognized order action' } }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
