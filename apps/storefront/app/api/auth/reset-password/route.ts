import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, UserModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const { email, otp, newPassword } = await req.json();

    if (!email || !otp || !newPassword || newPassword.length < 8) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Email, valid 6-digit OTP, and new password (min 8 chars) are required.' },
      }, { status: 400 });
    }

    await connectToDatabase();
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user || user.emailOtp !== otp || !user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_OTP', message: 'Invalid or expired OTP code.' },
      }, { status: 400 });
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
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
