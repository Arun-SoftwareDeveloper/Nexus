import { NextRequest, NextResponse } from 'next/server';
import { CourierIntelligenceService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { config } from '@nexus/config';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await AuthUtils.getAuthenticatedUser(req);
    const body = await req.json().catch(() => ({}));
    const ownerEmail = authUser?.email || config.owner.primaryOwnerEmail;

    const result = await CourierIntelligenceService.rejectCourierSwitch(
      (await params).id,
      ownerEmail,
      body.decisionNote || 'Rejected by Primary Super Admin Owner: Retain incumbent routing policy.'
    );

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
