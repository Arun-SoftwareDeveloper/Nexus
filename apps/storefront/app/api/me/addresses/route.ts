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

    const addresses = await UserDataService.getUserAddresses(authUser.sub);
    return NextResponse.json({ success: true, data: addresses });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'ADDRESS_FETCH_FAILED', message: error.message } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    if (!authUser) {
      return NextResponse.json(
        { success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
        { status: 401 }
      );
    }

    const body = await req.json();
    const address = await UserDataService.createAddress(authUser.sub, body);
    return NextResponse.json({ success: true, data: address });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'ADDRESS_CREATE_FAILED', message: error.message } },
      { status: 400 }
    );
  }
}
