import { NextRequest, NextResponse } from 'next/server';
import { AuthUtils } from '@nexus/auth-utils';
import { connectToDatabase, UserModel } from '@nexus/db';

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
    const user = (await UserModel.findById(payload.sub).populate('wishlist').lean()) as any;
    return NextResponse.json({ success: true, data: user?.wishlist || [] });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

    const { productId } = await req.json();
    if (!productId) {
      return NextResponse.json({ success: false, error: { code: 'INVALID_INPUT', message: 'Product ID required' } }, { status: 400 });
    }

    await connectToDatabase();
    const user = await UserModel.findById(payload.sub);
    if (!user) throw new Error('User not found');

    const index = user.wishlist.findIndex((id: any) => id.toString() === productId);
    let inWishlist = false;

    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(productId as any);
      inWishlist = true;
    }

    await user.save();
    return NextResponse.json({
      success: true,
      data: { inWishlist, wishlistCount: user.wishlist.length },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
