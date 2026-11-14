import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OrderModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const paidOrders = await OrderModel.find({ paymentStatus: 'paid' }).lean();

    const grossSalesPaise = paidOrders.reduce((acc, o) => acc + (o.grandTotal || 0), 0);
    const totalGstPaise = paidOrders.reduce((acc, o) => acc + (o.taxTotal || 0), 0);
    const shippingRevenuePaise = paidOrders.reduce((acc, o) => acc + (o.shippingCharge || 0), 0);

    // Group by state for GST breakdown
    const stateGstBreakdown: Record<string, { totalSales: number; gstCollected: number }> = {};
    for (const order of paidOrders) {
      const state = order.shippingAddress?.state || 'Karnataka';
      if (!stateGstBreakdown[state]) {
        stateGstBreakdown[state] = { totalSales: 0, gstCollected: 0 };
      }
      stateGstBreakdown[state].totalSales += order.grandTotal || 0;
      stateGstBreakdown[state].gstCollected += order.taxTotal || 0;
    }

    return NextResponse.json({
      success: true,
      data: {
        grossSales: grossSalesPaise / 100,
        totalGstCollected: totalGstPaise / 100,
        shippingRevenue: shippingRevenuePaise / 100,
        paidOrdersCount: paidOrders.length,
        stateGstBreakdown,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'FINANCE_GET_FAILED', message: error.message } }, { status: 500 });
  }
}
