import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { TenantService } from '@nexus/services';
import { TenantModel, TenantSettingsModel } from '@nexus/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const user = AuthUtils.getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const tenantId = (await params).tenantId;
    const context = await TenantService.resolveTenantContext(tenantId, user);
    const settings = await TenantSettingsModel.findOne({ tenantId }).lean<any>();

    return NextResponse.json({
      success: true,
      data: {
        context,
        branding: settings?.branding,
        regional: settings?.regional,
        features: settings?.features,
      },
    });
  } catch (error: any) {
    const status = error.message?.includes('Forbidden') || error.message?.includes('isolation') ? 403 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> }
) {
  try {
    const user = AuthUtils.getAuthenticatedUser(req);
    if (!user || (user.role !== 'superadmin' && !(user as any).isOwner)) {
      return NextResponse.json({ success: false, error: 'Platform Super Admin required.' }, { status: 403 });
    }

    const tenantId = (await params).tenantId;
    const body = await req.json();

    const updated = await TenantModel.findOneAndUpdate(
      { tenantId },
      { $set: body },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
