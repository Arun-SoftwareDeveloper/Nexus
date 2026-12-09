import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { TenantService } from '@nexus/services';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const user = AuthUtils.getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { sku, adjustment, reason } = await req.json();
    if (!sku || adjustment === undefined) {
      return NextResponse.json({ success: false, error: 'SKU and adjustment amount are required.' }, { status: 400 });
    }

    const result = await TenantService.adjustTenantStock(
      (await params).tenantId,
      sku,
      Number(adjustment),
      reason || 'Manual inventory adjustment',
      user
    );

    return NextResponse.json({
      success: true,
      data: result,
      message: `Stock for ${sku} updated to ${result.newStock} units.`,
    });
  } catch (error: any) {
    const status = error.message?.includes('Forbidden') || error.message?.includes('isolation') ? 403 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
