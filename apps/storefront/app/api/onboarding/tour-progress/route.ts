import { NextRequest, NextResponse } from 'next/server';
import { OnboardingService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId') || 'session_guest';
    const userId = searchParams.get('userId') || undefined;
    const tourId = searchParams.get('tourId') || 'storefront_main_tour';

    const progress = await OnboardingService.getTourProgress(sessionId, userId, tourId);
    return NextResponse.json({ success: true, progress });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId = 'session_guest', step = 1, action = 'NEXT', feedback } = body;

    const updated = await OnboardingService.updateTourStep(sessionId, Number(step), action, feedback);
    return NextResponse.json({ success: true, progress: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
