import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { NotificationService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId') || 'customer_demo_id';
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    const result = await NotificationService.getUserNotifications(userId, { unreadOnly });
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { userId, notificationId, markAll } = body;

    if (markAll) {
      await NotificationService.markAllAsRead(userId || 'customer_demo_id');
      return NextResponse.json({ success: true, message: 'All notifications marked as read' });
    }

    if (notificationId) {
      await NotificationService.markAsRead(notificationId, userId || 'customer_demo_id');
      return NextResponse.json({ success: true, message: 'Notification marked as read' });
    }

    return NextResponse.json({ success: false, error: 'Missing notificationId or markAll' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
