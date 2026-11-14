import { NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { CampaignService, AbandonedCartService } from '@nexus/services';

export async function GET() {
  try {
    await connectToDatabase();
    const overview = await CampaignService.getOverviewMetrics();
    const cartRecovery = await AbandonedCartService.getRecoveryMetrics();

    return NextResponse.json({
      success: true,
      data: {
        ...overview,
        cartRecovery,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
