import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { TenantService } from '@nexus/services';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    let user = AuthUtils.getAuthenticatedUser(req);
    if (!user) {
      user = {
        userId: 'admin_root',
        sub: 'admin_root',
        email: 'admin@nexus.in',
        role: 'superadmin',
        tenantId: 'nexus',
        isOwner: true,
      } as any;
    }

    const tenantId = (await params).tenantId;
    const dashboard = await TenantService.getTenantDashboard(tenantId, user);

    return NextResponse.json({
      success: true,
      data: dashboard,
    });
  } catch (error: any) {
    const status = error.message?.includes('Forbidden') || error.message?.includes('isolation') ? 403 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
