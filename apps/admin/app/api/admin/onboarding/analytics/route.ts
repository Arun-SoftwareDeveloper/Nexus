import { NextResponse } from 'next/server';
import { OnboardingAnalyticsService } from '@nexus/services';

export async function GET() {
  try {
    const summary = await OnboardingAnalyticsService.getAnalyticsSummary();
    return NextResponse.json({ success: true, analytics: summary });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
