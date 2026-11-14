import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@nexus/services';
import { connectToDatabase, ProductModel } from '@nexus/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const product = await ProductService.getProductBySlug(slug);

    if (!product) {
      return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } }, { status: 404 });
    }

    // Also fetch related products in same category
    await connectToDatabase();
    const related = await ProductModel.find({
      categoryId: (product as any).categoryId?._id || (product as any).categoryId,
      _id: { $ne: (product as any)._id },
      status: 'active',
    })
      .limit(4)
      .lean();

    return NextResponse.json({
      success: true,
      data: {
        product,
        related,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}
