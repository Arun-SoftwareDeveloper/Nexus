import { NextRequest, NextResponse } from 'next/server';
import { CourierIntelligenceService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const pin = body.destinationPin || '560001';

    const recommendation = await CourierIntelligenceService.getRecommendation({
      destinationPin: pin,
      state: body.state,
      cod: body.cod,
      weightGrams: body.weightGrams,
      orderValuePaise: body.orderValuePaise,
    });

    return NextResponse.json({ success: true, data: recommendation });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
  }
}
