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

    // Check if ID is a Courier Switch Request or an Admin User ID
    if ((await params).id.startsWith('CSR-')) {
      const result = await CourierIntelligenceService.approveCourierSwitch(
        (await params).id,
        ownerEmail,
        body.decisionNote || 'Approved via Central Approval Center'
      );
      return NextResponse.json(result);
    }

    // Default to admin account approval
    const result = await AdminApprovalService.approveAdminAccount(
      (await params).id,
      ownerEmail,
      body.role,
      body.permissions
    );

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
