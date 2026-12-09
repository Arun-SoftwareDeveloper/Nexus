import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { CustomerSegmentationService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';

    const segments = await CustomerSegmentationService.getTenantSegments(tenantId, authUser ? {
      role: authUser.role,
      tenantId: authUser.tenantId || tenantId,
    } : undefined);

    return NextResponse.json({ success: true, data: segments });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.message.includes('Forbidden') ? 403 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ success: false, error: 'Segment name is required' }, { status: 400 });
    }

    const saved = await CustomerSegmentationService.saveSegment(tenantId, body, authUser ? {
      userId: authUser.userId,
      email: authUser.email,
      role: authUser.role,
      tenantId: authUser.tenantId || tenantId,
    } : undefined);

    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.message.includes('Unauthorized') ? 403 : 500 });
  }
}
