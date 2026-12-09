import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const searchParams = req.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId') || undefined;

    const quota = await VirtualTryOnService.checkUserQuota(authUser?.userId, sessionId);

    return NextResponse.json({
      success: true,
      quota,
    });
  } catch (error: any) {
    console.error('Try-on quota API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to check try-on quota' },
      { status: 500 }
    );
  }
}
