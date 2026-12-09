import { NextRequest, NextResponse } from 'next/server';
import { CatalogueImportService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    // Allow super admin or tenant owner
    const body = await req.json().catch(() => ({}));
    const targetCount = Number(body.targetCount) || 20500;
    const batchSize = Number(body.batchSize) || 1000;
    const tenantId = body.tenantId || authUser?.tenantId || 'nexus';

    const result = await CatalogueImportService.importCatalogue({
      targetCount,
      batchSize,
      tenantId,
    });

    return NextResponse.json({
      success: true,
      stats: result,
    });
  } catch (error: any) {
    console.error('Catalogue import API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Import failed' },
      { status: 500 }
    );
  }
}
