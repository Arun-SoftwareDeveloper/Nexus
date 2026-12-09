import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await enforceRateLimit(req, 'auth-forgot-password', 10, 60);
    if (rateLimited) return rateLimited;
    const { email } = await req.json();
    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'INVALID_INPUT', message: 'Valid email address is required.' },
        },
        { status: 400 }
      );
    }

    const result = await AuthService.requestPasswordReset(email);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'SERVER_ERROR', message: error.message || 'Error processing request.' },
      },
      { status: 500 }
    );
  }
}
