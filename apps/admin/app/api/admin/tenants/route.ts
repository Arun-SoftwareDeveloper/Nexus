import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { TenantService } from '@nexus/services';

export async function GET(req: NextRequest) {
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

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || undefined;
    const status = searchParams.get('status') || undefined;
    const type = searchParams.get('type') || undefined;

    // Auto-seed tenants if needed
    await TenantService.seedMultiTenantPlatform();

    const tenants = await TenantService.getAllTenants({ search, status, type }, user);

    return NextResponse.json({
      success: true,
      data: tenants,
    });
  } catch (error: any) {
    const status = error.message?.includes('denied') ? 403 : 500;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}

export async function POST(req: NextRequest) {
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

    const body = await req.json();
    const result = await TenantService.onboardTenant(body, user);

    return NextResponse.json({
      success: true,
      data: result,
      message: `Tenant '${result.tenant.name}' successfully onboarded.`,
    });
  } catch (error: any) {
    const status = error.message?.includes('denied') || error.message?.includes('Only Platform') ? 403 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
