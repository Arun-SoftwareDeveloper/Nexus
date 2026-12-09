import { NextRequest, NextResponse } from 'next/server';
import { CatalogueImportService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const summary = await CatalogueImportService.getCatalogSummary();
    return NextResponse.json({
      success: true,
      summary,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
