import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { AbandonedCartService } from '@nexus/services';

export async function GET() {
  try {
    await connectToDatabase();
    const metrics = await AbandonedCartService.getRecoveryMetrics();
    return NextResponse.json({ success: true, data: metrics });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { cartId, stage } = body;

    if (!cartId) {
      return NextResponse.json({ success: false, error: 'cartId is required' }, { status: 400 });
    }

    const outcome = await AbandonedCartService.processRecoveryStep(cartId, stage);
    return NextResponse.json({ success: true, data: outcome });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
