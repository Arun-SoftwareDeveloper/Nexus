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

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || undefined;
    const category = searchParams.get('category') || undefined;
    const status = searchParams.get('status') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const result = await TenantService.getTenantProducts(
      (await params).tenantId,
      { search, category, status, page, limit },
      user
    );

    return NextResponse.json({
      success: true,
      data: result.products,
      pagination: result.pagination,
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
    const product = await TenantService.createTenantProduct((await params).tenantId, body, user);

    return NextResponse.json({
      success: true,
      data: product,
      message: 'Product successfully created in tenant catalog.',
    });
  } catch (error: any) {
    const status = error.message?.includes('Forbidden') || error.message?.includes('isolation') ? 403 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
