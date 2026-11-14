import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const measurements = await req.json();

    const recommendation = AiService.recommendSize(measurements);

    return NextResponse.json({
      success: true,
      data: recommendation,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'SIZE_RECOMMENDATION_FAILED', message: error.message },
    }, { status: 400 });
  }
}
