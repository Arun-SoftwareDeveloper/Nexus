import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { CustomerSegmentationService } from '@nexus/services';

export async function GET() {
  try {
    await connectToDatabase();
    const segments = await CustomerSegmentationService.getAllSegments();
    return NextResponse.json({ success: true, data: segments });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ success: false, error: 'Segment name is required' }, { status: 400 });
    }

    const saved = await CustomerSegmentationService.saveSegment(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
