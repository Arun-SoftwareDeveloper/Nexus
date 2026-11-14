import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    if (!productId) {
      return NextResponse.json({ success: false, error: 'productId is required' }, { status: 400 });
    }

    const intelligence = await AiService.analyzeReviewIntelligence(productId);

    return NextResponse.json({
      success: true,
      data: intelligence,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
