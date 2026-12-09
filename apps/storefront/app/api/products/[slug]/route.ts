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
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } },
        { status: 404 }
      );
    }

    // High-performance projected query for related products in the same category
    await connectToDatabase();
    const related = await ProductModel.find({
      categoryId: (product as any).categoryId?._id || (product as any).categoryId,
      _id: { $ne: (product as any)._id },
      status: 'active',
      isAvailable: true,
    })
      .select('title slug brand price compareAtPrice images variants averageRating reviewCount')
      .limit(4)
      .lean();

    return NextResponse.json(
      {
        success: true,
        data: {
          product,
          related,
        },
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { code: 'SERVER_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
