import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsService, AnalyticsTimeRange } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const range = (searchParams.get('range') || '30d') as AnalyticsTimeRange;
    const start = searchParams.get('start') || undefined;
    const end = searchParams.get('end') || undefined;

    const [
      executiveMetrics,
      timeline,
      orderPipeline,
      topProducts,
      geo,
      payments,
      alerts,
      rfm,
      funnel,
      profitability,
    ] = await Promise.all([
      AnalyticsService.getExecutiveMetrics(range, start, end),
      AnalyticsService.getRevenueTimeline(range, start, end),
      AnalyticsService.getOrderStatusDistribution(range, start, end),
      AnalyticsService.getTopProducts(range, start, end),
      AnalyticsService.getGeographicalBreakdown(range, start, end),
      AnalyticsService.getPaymentAnalytics(range, start, end),
      AnalyticsService.getExecutiveAlerts(),
      AnalyticsService.getRfmSegmentation(),
      AnalyticsService.getConversionFunnel(),
      AnalyticsService.getProductProfitability(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        executiveMetrics,
        timeline,
        orderPipeline,
        topProducts,
        geo,
        payments,
        alerts,
        rfm,
        funnel,
        profitability,
      },
    });
  } catch (error: any) {
    console.error('CEO Analytics Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: { code: 'CEO_ANALYTICS_FAILED', message: error.message },
      },
      { status: 500 }
    );
  }
}
