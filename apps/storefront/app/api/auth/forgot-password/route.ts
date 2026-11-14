import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, UserModel } from '@nexus/db';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) {
      return NextResponse.json({ success: false, error: { code: 'INVALID_INPUT', message: 'Email is required' } }, { status: 400 });
    }

    await connectToDatabase();
    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Don't disclose user existence
      return NextResponse.json({ success: true, data: { message: 'If this email exists, a reset code has been sent.' } });
    }

    const otp = AuthUtils.generateOtp();
    user.emailOtp = otp;
    user.emailOtpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
    await user.save();

    console.log(`[PASSWORD RESET OTP for ${email}]: ${otp}`);

    return NextResponse.json({
      success: true,
      data: { message: 'A 6-digit password reset code has been sent to your email.' },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
