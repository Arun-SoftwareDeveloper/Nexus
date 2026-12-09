import { NextRequest, NextResponse } from 'next/server';
import { CourierPerformanceModel } from '@nexus/db';
import { CourierIntelligenceService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    await CourierIntelligenceService.seedHistoricalPerformanceData();
    const data = await CourierPerformanceModel.find().sort({ calculatedScore: -1 }).lean();
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
  }
}
