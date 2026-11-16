import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const { jobId, sessionId } = await req.json();
    if (!jobId || !sessionId) {
      return NextResponse.json(
        { success: false, error: 'Job ID and Session ID are required for secure deletion.' },
        { status: 400 }
      );
    }

    const deleted = await VirtualTryOnService.deleteTryOn(jobId, sessionId);

    return NextResponse.json({
      success: true,
      deleted,
      message: 'Photo and try-on record permanently removed.',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
