import { NextRequest, NextResponse } from 'next/server';
import { CampaignOrchestratorService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';

    const result = await CampaignOrchestratorService.launchCampaign(tenantId, id, authUser ? {
      role: authUser.role,
      tenantId: authUser.tenantId || tenantId,
    } : undefined);

    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.message.includes('Unauthorized') ? 403 : 500 });
  }
}
