import { NextRequest, NextResponse } from 'next/server';
import { CampaignOrchestratorService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';

    const insights = await CampaignOrchestratorService.getAiMarketingInsights(tenantId, authUser ? {
      role: authUser.role,
      tenantId: authUser.tenantId || tenantId,
    } : undefined);

    return NextResponse.json({ success: true, insights });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
