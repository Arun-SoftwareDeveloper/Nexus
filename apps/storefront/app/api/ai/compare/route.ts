import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productIds } = body;

    if (!Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'productIds must be a non-empty array' },
        { status: 400 }
      );
    }

    const comparison = await AiService.compareProducts(productIds.slice(0, 4));

    return NextResponse.json({
      success: true,
      data: comparison,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
