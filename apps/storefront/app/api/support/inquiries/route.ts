import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, SupportTicketModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';
import { OpenSourceSupportLlmService } from '@nexus/services';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await enforceRateLimit(req, 'support-inquiries', 15, 60);
    if (rateLimited) return rateLimited;
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();

    const {
      name,
      email,
      phone,
      orderNumber,
      subject = 'Customer Support Inquiry',
      category = 'General Inquiry',
      message,
      source = 'contact_page',
    } = body;

    if (!message || String(message).trim().length < 2) {
      return NextResponse.json(
        { success: false, error: 'Please include a short message so our team can assist you.' },
        { status: 400 }
      );
    }

    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // Run Open-Source LLM Customer Support Agent immediately
    const llmResult = await OpenSourceSupportLlmService.generateSupportReply({
      customerName: name,
      customerEmail: email,
      subject,
      category,
      message,
      orderNumber,
    });

    const ticket = await SupportTicketModel.create({
      userId: authUser?.userId || undefined,
      ticketNumber,
      customerName: name || 'Valued Client',
      customerEmail: email || undefined,
      customerPhone: phone || undefined,
      orderNumber: orderNumber || undefined,
      source,
      subject,
      category,
      priority: orderNumber ? 'HIGH' : 'MEDIUM',
      status: 'OPEN',
      aiModelUsed: llmResult.modelUsed,
      aiDraftReply: llmResult.reply,
      messages: [
        {
          sender: 'customer',
          senderName: name || email || 'Customer',
          message: String(message).trim(),
          timestamp: new Date(),
        },
        {
          sender: 'ai_agent',
          senderName: `NEXUS Concierge (${llmResult.modelUsed})`,
          message: llmResult.reply,
          timestamp: new Date(),
        },
      ],
    });

    return NextResponse.json({
      success: true,
      data: {
        ticketId: ticket._id.toString(),
        ticketNumber: ticket.ticketNumber,
        aiReply: llmResult.reply,
        aiModelUsed: llmResult.modelUsed,
      },
    });
  } catch (err: any) {
    console.error('[Support Inquiries API Error]:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Unable to submit customer service request.' },
      { status: 500 }
    );
  }
}
