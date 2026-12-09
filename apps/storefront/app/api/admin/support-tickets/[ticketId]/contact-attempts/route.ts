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

    const updatedTicket = await DeliverySupportService.recordContactAttempt(
      (await params).ticketId,
      body,
      adminUser
    );

    return NextResponse.json({
      success: true,
      data: updatedTicket,
      message: 'Contact attempt recorded successfully.',
    });
  } catch (error: any) {
    console.error('Record contact attempt API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to record contact attempt' },
      { status: 500 }
    );
  }
}
