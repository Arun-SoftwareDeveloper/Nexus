import { NextRequest, NextResponse } from 'next/server';
import { AdminApprovalService, CourierIntelligenceService } from '@nexus/services';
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

    if ((await params).id.startsWith('CSR-')) {
      const result = await CourierIntelligenceService.rejectCourierSwitch(
        (await params).id,
        ownerEmail,
        body.decisionNote || 'Rejected via Central Approval Center'
      );
      return NextResponse.json(result);
    }

    const result = await AdminApprovalService.rejectAdminAccount(
      (await params).id,
      ownerEmail,
      body.reason || 'Rejected by Primary Super Admin Owner'
    );

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
