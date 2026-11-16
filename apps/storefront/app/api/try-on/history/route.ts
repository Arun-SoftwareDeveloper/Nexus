import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId') || '';
    const userId = searchParams.get('userId') || undefined;

    if (!sessionId && !userId) {
      return NextResponse.json({ success: true, history: [] });
    }

    const history = await VirtualTryOnService.getHistory(sessionId, userId);

    return NextResponse.json({
      success: true,
      history,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
