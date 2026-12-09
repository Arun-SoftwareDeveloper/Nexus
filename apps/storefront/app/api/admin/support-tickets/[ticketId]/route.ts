import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, DeliverySupportTicketModel, AuditLogModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';
import { config } from '@nexus/config';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    await connectToDatabase();
    const ticket = await DeliverySupportTicketModel.findOne({ ticketId: (await params).ticketId }).lean();
    if (!ticket) {
      return NextResponse.json(
        { success: false, error: 'Support ticket not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: ticket,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error fetching ticket' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const adminUser = authUser
      ? { id: authUser.userId, email: authUser.email, name: authUser.email }
      : {
          id: 'admin_owner',
          email: config.owner.primaryOwnerEmail,
          name: 'Arun Ramasamy',
        };

    const body = await req.json();
    const ticket = await DeliverySupportTicketModel.findOne({ ticketId: (await params).ticketId });

    if (!ticket) {
      return NextResponse.json(
        { success: false, error: 'Support ticket not found' },
        { status: 404 }
      );
    }

    if (body.status) ticket.status = body.status;
    if (body.priority) ticket.priority = body.priority;
    if (body.resolution) ticket.resolution = body.resolution;
    if (body.status === 'RESOLVED' || body.status === 'CLOSED') {
      ticket.resolvedAt = new Date();
    }

    if (body.internalNote) {
      ticket.internalNotes.push({
        noteId: `NOTE-${Date.now().toString().slice(-5)}`,
        adminId: adminUser.id,
        adminName: (adminUser as any).name || adminUser.email,
        content: body.internalNote,
        createdAt: new Date(),
      });
    }

    if (body.customerUpdate) {
      ticket.customerFacingUpdates.push({
        updateId: `CUST-${Date.now().toString().slice(-5)}`,
        message: body.customerUpdate,
        language: body.language || 'en',
        postedAt: new Date(),
        isPublic: true,
      });
    }

    await ticket.save();

    await AuditLogModel.create({
      adminId: adminUser.id,
      action: 'update_delivery_support_ticket',
      entity: 'delivery_support_ticket',
      entityId: ticket._id.toString(),
      details: {
        ticketId: ticket.ticketId,
        newStatus: body.status,
      },
    });

    return NextResponse.json({
      success: true,
      data: ticket,
      message: 'Support ticket updated successfully.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update ticket' },
      { status: 500 }
    );
  }
}
