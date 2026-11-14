import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, UserModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const customers = await UserModel.find({ role: 'customer' })
      .select('-passwordHash -refreshTokens')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ success: true, data: customers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'CUSTOMERS_GET_FAILED', message: error.message } }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { userId, isBlocked } = await req.json();
    await connectToDatabase();

    const user = await UserModel.findByIdAndUpdate(userId, { isBlocked }, { new: true });
    return NextResponse.json({ success: true, data: user });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'UPDATE_FAILED', message: error.message } }, { status: 400 });
  }
}
