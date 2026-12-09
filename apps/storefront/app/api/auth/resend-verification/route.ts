import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'EMAIL_REQUIRED',
            message: 'Email address is required to resend verification.',
          },
        },
        { status: 400 }
      );
    }

    const result = await AuthService.resendVerificationEmail(email);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'RESEND_FAILED',
          message: error.message || 'Could not resend verification email.',
        },
      },
      { status: 400 }
    );
  }
}
