import { NextRequest, NextResponse } from 'next/server';
import { OnboardingTriggerService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { event, recipient } = body;

    if (!event || !recipient) {
      return NextResponse.json(
        { success: false, error: 'Event name and recipient details are required.' },
        { status: 400 }
      );
    }

    const result = await OnboardingTriggerService.evaluateAndDispatch(event, recipient);
    return NextResponse.json({
      success: true,
      dispatched: result.dispatched,
      skippedOptOut: result.skippedOptOut,
      logsCount: result.logs.length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
