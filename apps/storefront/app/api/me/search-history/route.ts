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
    const limit = Number(searchParams.get('limit')) || 10;

    const history = await UserDataService.getSearchHistory(authUser.sub, limit);
    return NextResponse.json({ success: true, data: history });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'SEARCH_HISTORY_FAILED', message: error.message } },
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
    const { query } = body;
    if (!query) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_INPUT', message: 'query is required.' } },
        { status: 400 }
      );
    }

    const entry = await UserDataService.recordSearchHistory(authUser.sub, query);
    return NextResponse.json({ success: true, data: entry });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'RECORD_SEARCH_FAILED', message: error.message } },
      { status: 400 }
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

    await UserDataService.clearSearchHistory(authUser.sub);
    return NextResponse.json({ success: true, message: 'Search history cleared.' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'CLEAR_HISTORY_FAILED', message: error.message } },
      { status: 500 }
    );
  }
}
