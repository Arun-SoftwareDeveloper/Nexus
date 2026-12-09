import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ShipmentModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';
import mongoose from 'mongoose';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const authUser = await AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { message: 'Authentication required to track orders.' } },
        { status: 401 }
      );
    }

    const orderIdOrNumber = (await params).id;
    const query: Record<string, any> = {
      $or: [{ orderNumber: orderIdOrNumber }],
    };
    if (mongoose.Types.ObjectId.isValid(orderIdOrNumber)) {
      query.$or.push({ _id: new mongoose.Types.ObjectId(orderIdOrNumber) });
    }

    const order: any = await OrderModel.findOne(query).lean();
    if (!order) {
      return NextResponse.json(
        { success: false, error: { message: 'Order record could not be found.' } },
        { status: 404 }
      );
    }

    // STRICT DATA ISOLATION: User must own this order!
    if (order.userId && order.userId.toString() !== authUser.userId) {
      return NextResponse.json(
        { success: false, error: { message: 'Access denied: You do not have permission to inspect this order.' } },
        { status: 403 }
      );
    }

    // Fetch corresponding shipment if available
    let shipment: any = await ShipmentModel.findOne({ orderNumber: order.orderNumber }).lean();

    if (!shipment) {
      // Return structured order status tracking
      const milestones = [
        {
          status: 'confirmed',
          label: 'Order Confirmed',
          timestamp: order.createdAt,
          completed: true,
          description: 'Payment authorized and order sent to fulfillment.',
        },
        {
          status: 'packed',
          label: 'Packed at Atelier',
          timestamp: new Date(new Date(order.createdAt).getTime() + 4 * 60 * 60 * 1000),
          completed: order.status !== 'pending',
          description: 'Garment inspected, pressed, and packed in luxury garment bag.',
        },
        {
          status: 'shipped',
          label: 'Handed to Courier Partner',
          timestamp: new Date(new Date(order.createdAt).getTime() + 12 * 60 * 60 * 1000),
          completed: order.status === 'shipped' || order.status === 'delivered',
          description: `Dispatched with verified courier partner (${order.courierName || 'Shiprocket Express'}).`,
        },
        {
          status: 'delivered',
          label: 'Delivered',
          timestamp: order.status === 'delivered' ? new Date() : undefined,
          completed: order.status === 'delivered',
          description: 'Successfully handed over to customer.',
        },
      ];

      return NextResponse.json({
        success: true,
        data: {
          orderNumber: order.orderNumber,
          status: order.status,
          courierCode: order.courierCode || 'shiprocket',
          courierName: order.courierName || 'Shiprocket Express',
          awbCode: order.awbCode || `SR-${order.orderNumber.replace(/[^0-9]/g, '')}`,
          shippingAddress: order.shippingAddress,
          estimatedDelivery: order.estimatedDelivery || '2-3 Business Days',
          milestones,
          events: [],
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        orderNumber: order.orderNumber,
        status: shipment.status,
        courierCode: shipment.courierCode,
        courierName: shipment.courierName,
        awbCode: shipment.awbCode,
        shippingAddress: order.shippingAddress,
        estimatedDeliveryDate: shipment.estimatedDeliveryDate,
        actualDeliveryDate: shipment.actualDeliveryDate,
        events: shipment.trackingEvents,
        proofOfDelivery: shipment.proofOfDelivery,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}
