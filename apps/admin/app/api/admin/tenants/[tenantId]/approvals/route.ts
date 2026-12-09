import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { TenantService } from '@nexus/services';
import { TenantApprovalModel } from '@nexus/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const user = AuthUtils.getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'PENDING';

    TenantService.assertTenantAccess(user, (await params).tenantId);

    const approvals = await TenantApprovalModel.find({
      tenantId: (await params).tenantId,
      status,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: approvals,
    });
  } catch (error: any) {
    const status = error.message?.includes('Forbidden') || error.message?.includes('isolation') ? 403 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const user = AuthUtils.getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { approvalId, decision, comments } = await req.json();
    if (!approvalId || !decision) {
      return NextResponse.json({ success: false, error: 'approvalId and decision are required.' }, { status: 400 });
    }

    const result = await TenantService.processProductApproval(
      approvalId,
      decision,
      comments || '',
      user
    );

    return NextResponse.json({
      success: true,
      data: result,
      message: `Approval request ${decision.toLowerCase()} successfully.`,
    });
  } catch (error: any) {
    const status = error.message?.includes('Only Platform') || error.message?.includes('denied') ? 403 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
