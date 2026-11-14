import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { NotificationService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { userId, subscription } = body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return NextResponse.json({ success: false, error: 'Invalid push subscription payload' }, { status: 400 });
    }

    const saved = await NotificationService.savePushSubscription(userId || 'customer_demo_id', {
      endpoint: subscription.endpoint,
      keys: subscription.keys,
      userAgent: req.headers.get('user-agent') || 'Browser Client',
    });

    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { endpoint } = body;

    if (!endpoint) {
      return NextResponse.json({ success: false, error: 'Endpoint is required to unsubscribe' }, { status: 400 });
    }

    await NotificationService.deactivatePushSubscription(endpoint);
    return NextResponse.json({ success: true, message: 'Push subscription deactivated' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
