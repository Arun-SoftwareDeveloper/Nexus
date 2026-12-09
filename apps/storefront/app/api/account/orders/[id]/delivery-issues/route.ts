import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, DeliveryIssueModel, SupportTicketModel } from '@nexus/db';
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
    const issueId = `ISS-${Date.now().toString().slice(-6)}`;

    const issue = await DeliveryIssueModel.create({
      issueId,
      shipmentId: order.awbCode || `SHP-${order.orderNumber}`,
      orderNumber: order.orderNumber,
      userId: new mongoose.Types.ObjectId(authUser.userId),
      courierCode: order.courierCode || 'shiprocket',
      issueType: body.issueType || 'delayed_delivery',
      description: body.description || 'Customer reported a delivery exception.',
      status: 'open',
    });

    // Create an associated Support Ticket automatically
    const ticketNumber = `TICK-${Date.now().toString().slice(-6)}`;
    await SupportTicketModel.create({
      userId: new mongoose.Types.ObjectId(authUser.userId),
      ticketNumber,
      subject: `Logistics Issue: ${order.orderNumber} (${body.issueType})`,
      status: 'open',
      priority: 'high',
      category: 'logistics',
      messages: [
        {
          sender: 'customer',
          senderName: authUser.email.split('@')[0],
          message: body.description,
          timestamp: new Date(),
        },
      ],
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: 'Your delivery issue ticket has been registered. Our concierge team is investigating.',
      data: {
        issueId,
        ticketNumber,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
