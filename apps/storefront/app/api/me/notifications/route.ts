import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    const result = await UserDataService.getUserNotifications(authUser.sub, { unreadOnly });
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'NOTIFICATIONS_FETCH_FAILED', message: error.message } },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { notificationId, markAll } = body;

    if (markAll) {
      const res = await UserDataService.markAllNotificationsAsRead(authUser.sub);
      return NextResponse.json({ success: true, data: res });
    }

    if (notificationId) {
      const res = await UserDataService.markNotificationAsRead(authUser.sub, notificationId);
      return NextResponse.json({ success: true, data: res });
    }

    return NextResponse.json(
      { success: false, error: { code: 'INVALID_INPUT', message: 'Either notificationId or markAll is required.' } },
      { status: 400 }
    );
  } catch (error: any) {
    const isUnauthorized = error.message.includes('unauthorized');
    return NextResponse.json(
      {
        success: false,
        error: {
          code: isUnauthorized ? 'FORBIDDEN' : 'UPDATE_FAILED',
          message: error.message,
        },
      },
      { status: isUnauthorized ? 403 : 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    let notificationId = searchParams.get('id') || searchParams.get('notificationId');

    if (!notificationId) {
      try {
        const body = await req.json();
        notificationId = body?.notificationId;
      } catch {
        // no body
      }
    }

    if (!notificationId) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'Notification ID is required.' } },
        { status: 400 }
      );
    }

    const res = await UserDataService.deleteNotification(authUser.sub, notificationId);
    return NextResponse.json({ success: true, data: res });
  } catch (error: any) {
    const isUnauthorized = error.message.includes('unauthorized');
    return NextResponse.json(
      {
        success: false,
        error: {
          code: isUnauthorized ? 'FORBIDDEN' : 'DELETE_FAILED',
          message: error.message,
        },
      },
      { status: isUnauthorized ? 403 : 400 }
    );
  }
}
