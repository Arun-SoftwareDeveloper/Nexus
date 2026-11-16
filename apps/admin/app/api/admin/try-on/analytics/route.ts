import { NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';

export async function GET() {
  try {
    const analytics = await VirtualTryOnService.getAnalytics();
    return NextResponse.json({
      success: true,
      analytics,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
