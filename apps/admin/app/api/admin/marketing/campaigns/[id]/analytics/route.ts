import { NextRequest, NextResponse } from 'next/server';
import { CampaignOrchestratorService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';

    const analytics = await CampaignOrchestratorService.getCampaignAnalytics(tenantId, id, authUser ? {
      role: authUser.role,
      tenantId: authUser.tenantId || tenantId,
    } : undefined);

    return NextResponse.json({ success: true, analytics });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.message.includes('Forbidden') ? 403 : 500 });
  }
}
