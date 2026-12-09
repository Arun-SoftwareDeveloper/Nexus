import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { UserDataService } from '@nexus/services';

export async function PUT(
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
    const body = await req.json();
    const updated = await UserDataService.updateAddress(authUser.sub, id, body);
    return NextResponse.json({ success: true, data: updated });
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

export async function DELETE(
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
    const result = await UserDataService.deleteAddress(authUser.sub, id);
    return NextResponse.json({ success: true, data: result });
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
