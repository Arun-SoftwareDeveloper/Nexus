import { NextRequest, NextResponse } from 'next/server';
import { CourierIntelligenceService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const data = await CourierIntelligenceService.getOverviewAnalytics();
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}
