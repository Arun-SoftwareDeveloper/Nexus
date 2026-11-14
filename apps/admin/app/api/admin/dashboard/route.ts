import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ProductModel, UserModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const [todayOrders, totalCustomers, lowStockCount] = await Promise.all([
      OrderModel.find({ status: { $ne: 'cancelled' } }).limit(10).lean(),
      UserModel.countDocuments({ role: 'customer' }),
      ProductModel.countDocuments({ 'variants.stock': { $lte: 5 } }),
    ]);

    const totalRevenue = todayOrders.reduce((acc, o) => acc + (o.grandTotal || 0), 0);

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          todayRevenuePaise: totalRevenue,
          todayOrdersCount: todayOrders.length,
          totalCustomers,
          lowStockCount,
        },
        recentOrders: todayOrders,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'DASHBOARD_METRICS_FAILED',
          message: error.message || 'Unable to retrieve dashboard metrics',
        },
      },
      { status: 500 }
    );
  }
}
