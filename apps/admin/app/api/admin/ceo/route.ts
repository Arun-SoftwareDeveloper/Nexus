import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const [executiveMetrics, rfm, funnel, geo, profitability] = await Promise.all([
      AnalyticsService.getExecutiveMetrics(),
      AnalyticsService.getRfmSegmentation(),
      AnalyticsService.getConversionFunnel(),
      AnalyticsService.getGeographicalBreakdown(),
      AnalyticsService.getProductProfitability(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        executiveMetrics,
        rfm,
        funnel,
        geo,
        profitability,
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'CEO_ANALYTICS_FAILED', message: error.message },
    }, { status: 500 });
  }
}
