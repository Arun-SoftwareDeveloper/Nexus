import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await req.json();
    const { message } = body;
    if (!message) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Message is required.' } },
        { status: 400 }
      );
    }

    const ticket = await UserDataService.addTicketMessage(authUser.sub, id, message);
    return NextResponse.json({ success: true, data: ticket });
  } catch (error: any) {
    const isUnauthorized = error.message.includes('unauthorized');
    return NextResponse.json(
      {
        success: false,
        error: {
          code: isUnauthorized ? 'FORBIDDEN' : 'MESSAGE_FAILED',
          message: error.message,
        },
      },
      { status: isUnauthorized ? 403 : 400 }
    );
  }
}
