import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const tickets = await UserDataService.getUserTickets(authUser.sub);
    return NextResponse.json({ success: true, data: tickets });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'TICKETS_FETCH_FAILED', message: error.message } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { subject, category, message, priority } = body;
    if (!subject || !message) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Subject and message are required.' } },
        { status: 400 }
      );
    }

    const ticket = await UserDataService.createSupportTicket(authUser.sub, {
      subject,
      category,
      message,
      priority,
    });
    return NextResponse.json({ success: true, data: ticket });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'TICKET_CREATE_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
