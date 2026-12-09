import { NextRequest, NextResponse } from 'next/server';
import { DeliverySupportService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { config } from '@nexus/config';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ ticketId: string }> }
) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const adminUser = authUser
      ? { id: authUser.userId, email: authUser.email, name: authUser.email.split('@')[0] }
      : { id: 'admin_owner', email: config.owner.primaryOwnerEmail, name: 'Arun Ramasamy' };

    const body = await req.json();

    const escalatedTicket = await DeliverySupportService.escalateSupportTicket(
      (await params).ticketId,
      body.reason || 'Escalated by logistics administrator',
      adminUser
    );

    return NextResponse.json({
      success: true,
      data: escalatedTicket,
      message: 'Support ticket successfully escalated to Primary Super Admin Owner.',
    });
  } catch (error: any) {
    console.error('Escalate ticket API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to escalate support ticket' },
      { status: 500 }
    );
  }
}
