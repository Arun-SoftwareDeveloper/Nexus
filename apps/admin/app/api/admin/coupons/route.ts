import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, CouponModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const coupons = await CouponModel.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: coupons });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'COUPONS_GET_FAILED', message: error.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await connectToDatabase();

    const coupon = await CouponModel.create({
      code: body.code.toUpperCase().trim(),
      type: body.type,
      value: Number(body.value),
      maxDiscountAmount: body.maxDiscountAmount ? Number(body.maxDiscountAmount) * 100 : undefined,
      minCartValue: body.minCartValue ? Number(body.minCartValue) * 100 : 0,
      maxUsage: Number(body.maxUsage) || 1000,
      startDate: new Date(),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    });

    return NextResponse.json({ success: true, data: coupon });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'COUPON_CREATE_FAILED', message: error.message } }, { status: 400 });
  }
}
