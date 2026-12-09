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

    const body = await req.json();
    const rows = Array.isArray(body.rows) ? body.rows : Array.isArray(body) ? body : [];

    if (!rows.length) {
      return NextResponse.json({ success: false, error: 'No product rows provided for bulk import.' }, { status: 400 });
    }

    const result = await TenantService.bulkUploadProducts((await params).tenantId, rows, user);

    return NextResponse.json({
      success: true,
      data: result,
      message: `Successfully processed ${result.importedCount} products (${result.failedCount} failed).`,
    });
  } catch (error: any) {
    const status = error.message?.includes('Forbidden') || error.message?.includes('isolation') ? 403 : 400;
    return NextResponse.json({ success: false, error: error.message }, { status });
  }
}
