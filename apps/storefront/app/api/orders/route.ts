import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { connectToDatabase, OrderModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return NextResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
    }
    const payload = AuthUtils.verifyAccessToken(token);
    if (!payload) {
      return NextResponse.json({ success: false, error: { code: 'TOKEN_EXPIRED', message: 'Session expired' } }, { status: 401 });
    }

    await connectToDatabase();
    const orders = await OrderModel.find({ userId: payload.sub }).sort({ createdAt: -1 }).lean();

    return NextResponse.json({ success: true, data: orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
