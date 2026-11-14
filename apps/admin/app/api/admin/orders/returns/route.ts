import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ReturnRequestModel, OrderModel, RefundModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    const query: Record<string, any> = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    const returns = await ReturnRequestModel.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: returns,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { returnNumber, status, pickupAwb } = body;

    const returnDoc = await ReturnRequestModel.findOne({ returnNumber });
    if (!returnDoc) {
      return NextResponse.json({ success: false, error: 'Return request not found' }, { status: 404 });
    }

    returnDoc.status = status;
    if (pickupAwb) returnDoc.pickupAwb = pickupAwb;
    await returnDoc.save();

    // If marked refunded, also update Order and create Refund record if not existing
    if (status === 'refunded') {
      await OrderModel.updateOne(
        { orderNumber: returnDoc.orderNumber },
        { status: 'returned', paymentStatus: 'refunded' }
      );

      const existingRefund = await RefundModel.findOne({ orderNumber: returnDoc.orderNumber });
      if (!existingRefund) {
        await RefundModel.create({
          refundNumber: `REF-${returnDoc.orderNumber}`,
          orderId: returnDoc.orderNumber,
          orderNumber: returnDoc.orderNumber,
          amountPaise: returnDoc.refundAmountPaise,
          reason: 'Customer return approved and processed',
          status: 'processed',
          gatewayRefundId: `rfnd_${returnDoc.orderNumber}`,
          processedBy: 'ADMIN_DESK',
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: returnDoc,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
