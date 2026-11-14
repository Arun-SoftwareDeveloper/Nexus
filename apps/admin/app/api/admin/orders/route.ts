import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ProductModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 20;

    const query: Record<string, unknown> = {};
    if (status) query.status = status;

    const [orders, total] = await Promise.all([
      OrderModel.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      OrderModel.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: orders,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'ORDERS_FETCH_FAILED', message: error.message },
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { orderNumber, status, awbCode } = body;

    const order = await OrderModel.findOne({ orderNumber });
    if (!order) throw new Error('Order not found.');

    if (status) {
      if (status === 'cancelled' && order.status !== 'cancelled') {
        for (const item of order.items) {
          if (item.productId && item.sku) {
            await ProductModel.updateOne(
              { _id: item.productId, 'variants.sku': item.sku },
              { $inc: { 'variants.$.stock': item.quantity, totalSold: -item.quantity } }
            );
          }
        }
      }
      order.status = status;
      order.statusHistory.push({
        status,
        timestamp: new Date(),
        actorType: 'admin',
        reason: 'Updated by Admin Operator',
      });
    }
    if (awbCode) {
      order.awbCode = awbCode;
    }

    await order.save();

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'ORDER_UPDATE_FAILED', message: error.message },
      },
      { status: 400 }
    );
  }
}
