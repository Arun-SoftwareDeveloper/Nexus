import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, CampaignDeliveryModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const channel = searchParams.get('channel');
    const status = searchParams.get('status');
    const limit = Number(searchParams.get('limit')) || 50;

    const query: Record<string, unknown> = {};
    if (channel) query.channel = channel;
    if (status) query.status = status;

    const logs = await CampaignDeliveryModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      data: logs.map((l: any) => ({
        id: l._id.toString(),
        campaignId: l.campaignId,
        userId: l.userId,
        recipientContact: l.recipientContact,
        channel: l.channel,
        category: l.category,
        status: l.status,
        idempotencyKey: l.idempotencyKey,
        providerResponse: l.providerResponse,
        failureReason: l.failureReason,
        sentAt: l.sentAt || l.createdAt,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
