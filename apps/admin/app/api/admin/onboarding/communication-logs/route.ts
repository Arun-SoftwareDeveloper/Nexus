import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OnboardingMessageLogModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get('limit')) || 50, 100);
    const channel = searchParams.get('channel');
    const status = searchParams.get('status');

    const filter: Record<string, any> = {};
    if (channel && channel !== 'ALL') filter.channel = channel;
    if (status && status !== 'ALL') filter.status = status;

    const logs = await OnboardingMessageLogModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
