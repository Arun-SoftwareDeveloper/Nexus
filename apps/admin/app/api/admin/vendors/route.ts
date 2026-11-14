import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, VendorModel } from '@nexus/db';

const DEFAULT_VENDORS = [
  {
    storeName: 'Atelier Milano S.r.l.',
    legalEntity: 'Atelier Milano Fashion House',
    gstin: '27AABCA1234F1Z5',
    email: 'partners@ateliermilano.it',
    phone: '+91 98200 11990',
    commissionRate: 15,
    rating: 4.9,
    status: 'approved',
    totalProducts: 48,
    totalPayouts: 485000,
  },
  {
    storeName: 'Tuscan Leather Guild',
    legalEntity: 'Tuscan Handcrafted Goods LLP',
    gstin: '29ABCDE5678G2Z1',
    email: 'contact@tuscanleather.in',
    phone: '+91 99000 22441',
    commissionRate: 12,
    rating: 4.8,
    status: 'approved',
    totalProducts: 26,
    totalPayouts: 312000,
  },
];

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    let vendors = await VendorModel.find({}).lean();

    if (vendors.length === 0) {
      await VendorModel.insertMany(DEFAULT_VENDORS);
      vendors = await VendorModel.find({}).lean();
    }

    return NextResponse.json({
      success: true,
      data: vendors,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'VENDORS_GET_FAILED', message: error.message },
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await connectToDatabase();

    const vendor = await VendorModel.create(body);

    return NextResponse.json({
      success: true,
      data: vendor,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'VENDOR_CREATE_FAILED', message: error.message },
    }, { status: 400 });
  }
}
