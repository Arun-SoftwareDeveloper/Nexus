import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;
    if (!jobId) {
      return NextResponse.json({ success: false, error: 'Job ID is required' }, { status: 400 });
    }

    const record = await VirtualTryOnService.getJobStatus(jobId);
    if (!record) {
      return NextResponse.json({ success: false, error: 'Try-on job not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      record,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
