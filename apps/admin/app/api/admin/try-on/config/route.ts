import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';

export async function GET() {
  try {
    const config = VirtualTryOnService.getConfig();
    return NextResponse.json({ success: true, config });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = VirtualTryOnService.updateConfig(body);
    return NextResponse.json({ success: true, config: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
