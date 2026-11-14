import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { NotificationService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || 'customer_demo_id';

    const prefs = await NotificationService.getPreferences(userId);
    return NextResponse.json({ success: true, data: prefs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const userId = body.userId || 'customer_demo_id';

    const updated = await NotificationService.updatePreferences(userId, body);
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
