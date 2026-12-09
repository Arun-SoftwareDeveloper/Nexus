import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ProductModel } from '@nexus/db';
import { EmailService } from '@nexus/services';

export const dynamic = 'force-dynamic';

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
      OrderModel.find(query)
        .populate('userId', 'email firstName lastName')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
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

    const order = await OrderModel.findOne({ orderNumber }).populate('userId', 'email firstName lastName');
    if (!order) throw new Error('Order not found.');

    const normalizedStatus = status ? String(status).toLowerCase() : undefined;

    if (normalizedStatus) {
      if (normalizedStatus === 'cancelled' && order.status !== 'cancelled') {
        for (const item of order.items) {
          if (item.productId && item.sku) {
            await ProductModel.updateOne(
              { _id: item.productId, 'variants.sku': item.sku },
              { $inc: { 'variants.$.stock': item.quantity, totalSold: -item.quantity } }
            );
          }
        }
      }
      order.status = normalizedStatus;
      order.statusHistory.push({
        status: normalizedStatus,
        timestamp: new Date(),
        actorType: 'admin',
        reason:
          normalizedStatus === 'confirmed'
            ? 'Order confirmed by Atelier Team'
            : normalizedStatus === 'packed'
              ? 'Packed & quality-checked with handwritten card'
              : normalizedStatus === 'shipped'
                ? `Dispatched via courier${awbCode ? ` (AWB: ${awbCode})` : ''}`
                : normalizedStatus === 'delivered'
                  ? 'Delivered to customer'
                  : 'Updated by Operations Team',
      });
    }
    if (awbCode) {
      order.awbCode = awbCode;
      if (!order.shipment) order.shipment = {} as any;
      order.shipment.awbCode = awbCode;
    }

    await order.save();

    // Send customer-friendly notification email for shipped / delivered updates
    if (normalizedStatus === 'shipped' || normalizedStatus === 'delivered') {
      const populatedUser = order.userId as any;
      const recipientEmail =
        order.guestEmail || populatedUser?.email || process.env.TEST_RECIPIENT_EMAIL || 'arunramasamy1711@gmail.com';
      const customerName = order.shippingAddress?.fullName || populatedUser?.firstName || 'Valued Client';
      const subject =
        normalizedStatus === 'shipped'
          ? `Your NEXUS Order #${order.orderNumber} is on its way!`
          : `Delivered: Your NEXUS Order #${order.orderNumber}`;
      const messageBody =
        normalizedStatus === 'shipped'
          ? `Great news, ${customerName}! Your parcel has been hand-inspected, packed, and dispatched.${awbCode ? ` Your tracking AWB is <strong>${awbCode}</strong>.` : ''}`
          : `Hello ${customerName}, your NEXUS order <strong>#${order.orderNumber}</strong> has been delivered. We hope you love your pieces — remember you have our 30-day doorstep home trial if you ever need a size swap!`;

      EmailService.sendEmail({
        to: recipientEmail,
        subject,
        html: `<div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF; border: 1px solid #E8E8E4; border-radius: 16px; overflow: hidden;">
          <div style="background: #1A1A2E; padding: 24px; text-align: center; color: #FFF; font-family: Georgia, serif; font-size: 20px; font-weight: bold; letter-spacing: 3px;">NEXUS<span style="color:#E8C547;">.</span></div>
          <div style="padding: 28px; color: #1A1A1A; font-size: 14px; line-height: 1.6;">
            <h2 style="font-family: Georgia, serif; color: #1A1A2E; margin-top: 0;">${subject}</h2>
            <p>${messageBody}</p>
          </div>
        </div>`,
        category: 'transactional',
      }).catch(() => {});
    }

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
