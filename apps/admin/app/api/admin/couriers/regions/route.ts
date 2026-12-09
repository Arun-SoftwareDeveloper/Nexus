import { NextRequest, NextResponse } from 'next/server';
import { CourierPerformanceModel } from '@nexus/db';
import { CourierIntelligenceService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    await CourierIntelligenceService.seedHistoricalPerformanceData();
    const regions = await CourierPerformanceModel.aggregate([
      {
        $group: {
          _id: '$destinationRegion',
          totalShipments: { $sum: '$totalShipments' },
          deliveredCount: { $sum: '$deliveredCount' },
          onTimeCount: { $sum: '$onTimeCount' },
          rtoCount: { $sum: '$rtoCount' },
          avgDeliveryHours: { $avg: '$avgDeliveryHours' },
          avgCost: { $avg: '$avgShippingCostPaise' },
        },
      },
      { $sort: { totalShipments: -1 } },
    ]);

    const formatted = regions.map((r) => ({
      region: r._id,
      totalShipments: r.totalShipments,
      onTimeRate: r.deliveredCount > 0 ? Number(((r.onTimeCount / r.deliveredCount) * 100).toFixed(1)) : 93,
      rtoRate: r.totalShipments > 0 ? Number(((r.rtoCount / r.totalShipments) * 100).toFixed(1)) : 2.5,
      avgDeliveryHours: Math.round(r.avgDeliveryHours),
      avgShippingCostRupees: Math.round(r.avgCost / 100),
    }));

    return NextResponse.json({ success: true, data: formatted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
  }
}
