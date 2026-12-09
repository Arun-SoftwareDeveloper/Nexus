import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, DeliverySupportTicketModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const searchParams = req.nextUrl.searchParams;
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const issueType = searchParams.get('issueType');
    const awb = searchParams.get('awb');
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    const filter: Record<string, any> = {};
    if (status && status !== 'ALL') filter.status = status;
    if (priority && priority !== 'ALL') filter.priority = priority;
    if (issueType && issueType !== 'ALL') filter.issueType = issueType;
    if (awb) filter.AWB = { $regex: awb, $options: 'i' };

    const tickets = await DeliverySupportTicketModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      data: tickets,
      count: tickets.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to list support tickets' },
      { status: 500 }
    );
  }
}
