import { NextRequest, NextResponse } from 'next/server';
import { DeliverySupportService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const directory = await DeliverySupportService.getCourierSupportDirectory();
    return NextResponse.json({
      success: true,
      data: directory,
    });
  } catch (error: any) {
    console.error('Courier support directory API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve courier support directory' },
      { status: 500 }
    );
  }
}
