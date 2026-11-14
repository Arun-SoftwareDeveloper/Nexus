import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    if (productId) {
      const fbt = await AiService.getFrequentlyBoughtTogether(productId);
      return NextResponse.json({
        success: true,
        data: { frequentlyBoughtTogether: fbt },
      });
    }

    // Default trending / semantic recommendations
    const trending = await AiService.semanticSearch('', { limit: 6 });
    return NextResponse.json({
      success: true,
      data: { trending },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
