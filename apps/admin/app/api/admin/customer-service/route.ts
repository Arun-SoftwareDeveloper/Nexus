import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, SupportTicketModel } from '@nexus/db';
import { OpenSourceSupportLlmService, EmailService } from '@nexus/services';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;

    const query: Record<string, unknown> = {};
    if (status && status !== 'ALL') {
      query.status = status;
    }

    const [tickets, openCount, inProgressCount, resolvedCount] = await Promise.all([
      SupportTicketModel.find(query)
        .populate('userId', 'email firstName lastName')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      SupportTicketModel.countDocuments({ status: 'OPEN' }),
      SupportTicketModel.countDocuments({ status: 'IN_PROGRESS' }),
      SupportTicketModel.countDocuments({ status: { $in: ['RESOLVED', 'CLOSED'] } }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          open: openCount,
          inProgress: inProgressCount,
          resolved: resolvedCount,
          total: openCount + inProgressCount + resolvedCount,
        },
        tickets,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to fetch customer service tickets' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { ticketId, action, replyMessage, status } = body;

    if (!ticketId) {
      return NextResponse.json({ success: false, error: 'ticketId is required' }, { status: 400 });
    }

    const ticket = await SupportTicketModel.findById(ticketId).populate('userId', 'email firstName lastName');
    if (!ticket) {
      return NextResponse.json({ success: false, error: 'Ticket not found' }, { status: 404 });
    }

    if (action === 'generate_ai_reply') {
      const firstCustomerMsg =
        ticket.messages.find((m: any) => m.sender === 'customer')?.message || ticket.subject;
      const latestCustomerMsg =
        [...ticket.messages].reverse().find((m: any) => m.sender === 'customer')?.message || firstCustomerMsg;

      const llmResult = await OpenSourceSupportLlmService.generateSupportReply({
        customerName: ticket.customerName || (ticket.userId as any)?.firstName,
        customerEmail: ticket.customerEmail || (ticket.userId as any)?.email,
        subject: ticket.subject,
        category: ticket.category,
        message: latestCustomerMsg,
        orderNumber: ticket.orderNumber,
      });

      ticket.aiDraftReply = llmResult.reply;
      ticket.aiModelUsed = llmResult.modelUsed;
      await ticket.save();

      return NextResponse.json({
        success: true,
        data: {
          ticket,
          llmResult,
        },
      });
    }

    if (action === 'send_reply') {
      if (!replyMessage || !String(replyMessage).trim()) {
        return NextResponse.json({ success: false, error: 'Reply message cannot be empty' }, { status: 400 });
      }

      ticket.messages.push({
        sender: 'support',
        senderName: 'NEXUS Customer Concierge',
        message: String(replyMessage).trim(),
        timestamp: new Date(),
      });

      ticket.status = status || 'RESOLVED';
      await ticket.save();

      // Send customer-friendly email if email exists
      const targetEmail = ticket.customerEmail || (ticket.userId as any)?.email;
      if (targetEmail) {
        EmailService.sendEmail({
          to: targetEmail,
          subject: `Re: ${ticket.subject} [${ticket.ticketNumber}] — NEXUS Concierge`,
          html: `<div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; max-width: 560px; margin: 0 auto; background: #FFF; border: 1px solid #E8E8E4; border-radius: 16px; overflow: hidden;">
            <div style="background: #1A1A2E; padding: 22px; text-align: center; color: #FFF; font-family: Georgia, serif; font-size: 20px; font-weight: bold; letter-spacing: 3px;">NEXUS<span style="color:#E8C547;">.</span></div>
            <div style="padding: 28px; color: #1A1A1A; font-size: 14px; line-height: 1.6;">
              <p style="font-size: 12px; color: #666; margin-top: 0;">Ticket #${ticket.ticketNumber}</p>
              <div style="white-space: pre-line;">${String(replyMessage).trim()}</div>
            </div>
          </div>`,
          category: 'transactional',
        }).catch(() => {});
      }

      return NextResponse.json({ success: true, data: { ticket } });
    }

    if (action === 'update_status' && status) {
      ticket.status = status;
      await ticket.save();
      return NextResponse.json({ success: true, data: { ticket } });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
