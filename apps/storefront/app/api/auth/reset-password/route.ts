import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { connectToDatabase, UserModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const { token, email, otp, newPassword } = await req.json();

    if (!newPassword || newPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          error: { code: 'INVALID_PASSWORD', message: 'Password must be at least 8 characters long.' },
        },
        { status: 400 }
      );
    }

    // 1. Token-based reset from email link
    if (token) {
      const result = await AuthService.resetPasswordWithToken(token, newPassword);
      return NextResponse.json({
        success: true,
        data: result,
      });
    }

    // 2. OTP-based reset
    if (email && otp) {
      await connectToDatabase();
      const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
      if (!user || user.emailOtp !== otp || !user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) {
        return NextResponse.json(
          {
            success: false,
            error: { code: 'INVALID_OTP', message: 'Invalid or expired OTP code.' },
          },
          { status: 400 }
        );
      }

      user.passwordHash = await AuthUtils.hashPassword(newPassword);
      user.emailOtp = undefined;
      user.emailOtpExpiresAt = undefined;
      user.refreshTokens = []; // Revoke previous sessions
      await user.save();

      return NextResponse.json({
        success: true,
        data: { message: 'Password has been updated successfully. Please log in with your new password.' },
      });
    }

    return NextResponse.json(
      {
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Either reset token or email and OTP must be provided.' },
      },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'RESET_FAILED', message: error.message || 'Password reset failed.' } },
      { status: 400 }
    );
  }
}
