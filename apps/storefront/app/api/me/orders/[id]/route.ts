import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const { id } = await params;
    const order = await UserDataService.getUserOrderById(authUser.sub, id);
    return NextResponse.json({ success: true, data: order });
  } catch (error: any) {
    const isDenied = error.message.includes('Access denied');
    return NextResponse.json(
      {
        success: false,
        error: {
          code: isDenied ? 'FORBIDDEN' : 'ORDER_NOT_FOUND',
          message: error.message,
        },
      },
      { status: isDenied ? 403 : 404 }
    );
  }
}
