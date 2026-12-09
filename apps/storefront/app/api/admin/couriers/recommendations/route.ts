import { NextRequest, NextResponse } from 'next/server';
import { CourierIntelligenceService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pin = searchParams.get('pin') || '600001'; // Default Chennai
    const cod = searchParams.get('cod') === 'true';
    const weight = Number(searchParams.get('weight')) || 500;

    const recommendation = await CourierIntelligenceService.getRecommendation({
      destinationPin: pin,
      cod,
      weightGrams: weight,
    });

    return NextResponse.json({
      success: true,
      data: recommendation,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}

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

    return NextResponse.json({
      success: true,
      data: recommendation,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}
