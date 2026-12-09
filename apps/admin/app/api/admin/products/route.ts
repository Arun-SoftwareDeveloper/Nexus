import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@nexus/services';
import { connectToDatabase, ProductModel } from '@nexus/db';
import { createProductSchema } from '@nexus/validators';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('q') || searchParams.get('search') || undefined;
    const status = (searchParams.get('status') as any) || undefined;
    const approvalStatus = (searchParams.get('approvalStatus') as any) || undefined;
    const category = searchParams.get('category') || undefined;
    const brand = searchParams.get('brand') || undefined;
    const inventoryLevel = (searchParams.get('inventoryLevel') as any) || undefined;
    const sort = (searchParams.get('sort') as any) || 'newest';
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 20;

    const result = await ProductService.getAdminProducts({
      search,
      status,
      approvalStatus,
      category,
      brand,
      inventoryLevel,
      sort,
      page,
      limit,
    });

    return NextResponse.json({
      success: true,
      data: result.products,
      products: result.products,
      kpis: result.kpis,
      meta: result.meta,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: { code: 'PRODUCTS_GET_FAILED', message: error.message },
      },
      { status: 500 }
    );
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
    return NextResponse.json(
      {
        success: false,
        error: { code: 'PRODUCT_CREATE_FAILED', message: error.message },
      },
      { status: 400 }
    );
  }
}
