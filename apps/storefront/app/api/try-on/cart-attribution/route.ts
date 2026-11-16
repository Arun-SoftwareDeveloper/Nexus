import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const { jobId } = await req.json();
    if (!jobId) {
      return NextResponse.json({ success: false, error: 'Job ID is required' }, { status: 400 });
    }

    const updated = await VirtualTryOnService.markAddedToCart(jobId);

    return NextResponse.json({
      success: true,
      updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
