import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ProductModel } from '@nexus/db';
import { createProductSchema } from '@nexus/validators';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('q');
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 20;

    const query: Record<string, unknown> = {};
    if (search) {
      query.$text = { $search: search };
    }

    const [products, total] = await Promise.all([
      ProductModel.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      ProductModel.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: products,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'PRODUCTS_GET_FAILED', message: error.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = createProductSchema.parse(body);

    await connectToDatabase();
    const product = await ProductModel.create(validated);

    return NextResponse.json({
      success: true,
      data: product,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'PRODUCT_CREATE_FAILED', message: error.message } }, { status: 400 });
  }
}
