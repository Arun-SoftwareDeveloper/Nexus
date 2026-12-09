import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, DeliveryFeedbackModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';
import mongoose from 'mongoose';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const authUser = await AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { message: 'Authentication required.' } },
        { status: 401 }
      );
    }

    const { id: orderIdOrNumber } = await params;
    const query: Record<string, any> = {
      $or: [{ orderNumber: orderIdOrNumber }],
    };
    if (mongoose.Types.ObjectId.isValid(orderIdOrNumber)) {
      query.$or.push({ _id: new mongoose.Types.ObjectId(orderIdOrNumber) });
    }

    const order: any = await OrderModel.findOne(query).lean();
    if (!order) {
      return NextResponse.json(
        { success: false, error: { message: 'Order not found.' } },
        { status: 404 }
      );
    }

    if (order.userId && order.userId.toString() !== authUser.userId) {
      return NextResponse.json(
        { success: false, error: { message: 'Access denied: You do not own this order.' } },
        { status: 403 }
      );
    }

    const body = await req.json();
    const feedback = await DeliveryFeedbackModel.findOneAndUpdate(
      { orderNumber: order.orderNumber },
      {
        $set: {
          shipmentId: order.awbCode || `SHP-${order.orderNumber}`,
          userId: new mongoose.Types.ObjectId(authUser.userId),
          courierCode: order.courierCode || 'shiprocket',
          rating: Number(body.rating) || 5,
          timelinessScore: Number(body.timelinessScore) || 5,
          packageCondition: body.packageCondition || 'intact',
          courierBehavior: body.courierBehavior || 'polite',
          comments: body.comments || '',
          updatedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your delivery feedback has been recorded.',
      data: feedback,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
