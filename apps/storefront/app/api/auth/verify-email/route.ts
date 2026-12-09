import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, email, otp } = body;

    // 1. Token-based verification (from email link click)
    if (token) {
      const result = await AuthService.verifyEmailToken(token);
      return NextResponse.json({
        success: true,
        data: result,
      });
    }

    // 2. 6-digit OTP verification
    if (email && otp) {
      const result = await AuthService.verifyEmailOtp(email, otp);
      return NextResponse.json({
        success: true,
        data: result,
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Either a verification token or email and 6-digit OTP must be provided.',
        },
      },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'VERIFICATION_FAILED',
          message: error.message || 'Email verification failed.',
        },
      },
      { status: 400 }
    );
  }
}
