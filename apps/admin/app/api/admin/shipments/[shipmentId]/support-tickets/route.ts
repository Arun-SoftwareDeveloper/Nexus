import { NextRequest, NextResponse } from 'next/server';
import { DeliverySupportService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { connectToDatabase, DeliverySupportTicketModel, ShipmentModel } from '@nexus/db';
import { config } from '@nexus/config';
import mongoose from 'mongoose';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shipmentId: string }> }
) {
  try {
    await connectToDatabase();
    const shipmentQuery: Record<string, any> = {
      $or: [{ awbCode: (await params).shipmentId }, { shipmentId: (await params).shipmentId }],
    };
    if (mongoose.Types.ObjectId.isValid((await params).shipmentId)) {
      shipmentQuery.$or.push({ _id: new mongoose.Types.ObjectId((await params).shipmentId) });
    }

    const shipment = await ShipmentModel.findOne(shipmentQuery).lean<any>();
    const query: Record<string, any> = {};

    if (shipment) {
      query.$or = [{ shipmentId: shipment._id }, { AWB: shipment.awbCode }];
    } else {
      query.$or = [{ AWB: (await params).shipmentId }];
      if (mongoose.Types.ObjectId.isValid((await params).shipmentId)) {
        query.$or.push({ shipmentId: new mongoose.Types.ObjectId((await params).shipmentId) });
      }
    }

    const tickets = await DeliverySupportTicketModel.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: tickets,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve support tickets' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ shipmentId: string }> }
) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const adminUser = authUser
      ? { id: authUser.userId, email: authUser.email, name: authUser.email.split('@')[0] }
      : { id: 'admin_owner', email: config.owner.primaryOwnerEmail, name: 'Arun Ramasamy' };

    const body = await req.json();

    const ticket = await DeliverySupportService.createDeliverySupportTicket(
      {
        shipmentId: (await params).shipmentId,
        orderNumber: body.orderNumber,
        AWB: body.AWB || (await params).shipmentId,
        issueType: body.issueType,
        priority: body.priority,
        description: body.description,
        contactMethod: body.contactMethod,
        providerReference: body.providerReference,
      },
      adminUser
    );

    return NextResponse.json({
      success: true,
      data: ticket,
      message: 'Delivery support ticket created successfully.',
    });
  } catch (error: any) {
    console.error('Create support ticket API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create delivery support ticket' },
      { status: 500 }
    );
  }
}
