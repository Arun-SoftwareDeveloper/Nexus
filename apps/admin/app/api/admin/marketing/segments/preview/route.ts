import { NextRequest, NextResponse } from 'next/server';
import { CustomerSegmentationService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';

    const body = await req.json();
    const preview = await CustomerSegmentationService.previewSegmentAudience(tenantId, body);

    return NextResponse.json({ success: true, preview });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
