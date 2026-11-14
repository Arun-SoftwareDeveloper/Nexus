import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || '';
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : 20;

    const results = await AiService.semanticSearch(q, {
      limit,
      minPrice,
      maxPrice,
    });

    return NextResponse.json({
      success: true,
      data: {
        query: q,
        total: results.length,
        products: results,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
