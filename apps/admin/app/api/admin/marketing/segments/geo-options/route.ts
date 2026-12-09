import { NextRequest, NextResponse } from 'next/server';
import { CustomerSegmentationService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';

    const { searchParams } = new URL(req.url);
    const state = searchParams.get('state') || undefined;
    const district = searchParams.get('district') || undefined;
    const city = searchParams.get('city') || undefined;

    const options = await CustomerSegmentationService.getGeographicOptions(tenantId, {
      state,
      district,
      city,
    });

    return NextResponse.json({ success: true, options });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
