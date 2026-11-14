import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const occasion = searchParams.get('occasion') || 'Executive Business Formal';

    const outfit = await AiService.buildOutfit(occasion);

    return NextResponse.json({
      success: true,
      data: outfit,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'OUTFIT_BUILDER_FAILED', message: error.message },
    }, { status: 500 });
  }
}
