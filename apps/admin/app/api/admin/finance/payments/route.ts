import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, TransactionModel, RefundModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const method = searchParams.get('method');
    const status = searchParams.get('status');

    const query: Record<string, any> = {};
    if (method && method !== 'all') {
      query.paymentMethod = method;
    }
    if (status && status !== 'all') {
      query.status = status;
    }

    const [transactions, refunds] = await Promise.all([
      TransactionModel.find(query).sort({ createdAt: -1 }).limit(100).lean(),
      RefundModel.find({}).sort({ createdAt: -1 }).limit(50).lean(),
    ]);

    const totalVolumePaise = transactions.reduce((acc, t) => acc + (t.amountPaise || 0), 0);
    const capturedCount = transactions.filter((t) => t.status === 'captured').length;
    const refundedCount = transactions.filter((t) => t.status === 'refunded').length;
    const failedCount = transactions.filter((t) => t.status === 'failed').length;

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalVolumeINR: Math.round(totalVolumePaise / 100),
          totalTransactions: transactions.length,
          capturedCount,
          refundedCount,
          failedCount,
        },
        transactions,
        refunds,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
