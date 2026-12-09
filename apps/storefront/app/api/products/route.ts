import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    const category = searchParams.get('category') || searchParams.get('categorySlug') || undefined;
    const search = searchParams.get('q') || searchParams.get('search') || undefined;
    const brand = searchParams.get('brand') || undefined;
    const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
    const rating = searchParams.get('rating') ? Number(searchParams.get('rating')) : undefined;
    const availability = (searchParams.get('availability') as any) || undefined;
    const sizes = searchParams.get('sizes') || searchParams.get('size') || undefined;
    const colors = searchParams.get('colors') || searchParams.get('color') || undefined;
    const discount = searchParams.get('discount') ? Number(searchParams.get('discount')) : undefined;
    const dealsOnly = searchParams.get('dealsOnly') === 'true';
    const sort = (searchParams.get('sort') as any) || 'featured';
    const page = searchParams.get('page') ? Number(searchParams.get('page')) : 1;
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : 16;
    const pinCode = searchParams.get('pinCode') || searchParams.get('postalCode') || undefined;

    // Optional user context for isolated search history recording
    const user = AuthUtils.getAuthenticatedUser(req);
    if (search && search.trim()) {
      ProductService.recordSearchQuery(search, user?.userId).catch(() => {});
    }

    const result = await ProductService.getProducts({
      category,
      search,
      brand,
      minPrice,
      maxPrice,
      rating,
      availability,
      sizes,
      colors,
      discount,
      dealsOnly,
      sort,
      page,
      limit,
      pinCode,
    });

    return NextResponse.json(
      {
        success: true,
        data: result.products,
        products: result.products,
        facets: result.facets,
        meta: result.meta,
      },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
        },
      }
    );
  } catch (error: any) {
    console.error('Products API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'FETCH_PRODUCTS_FAILED',
          message: error.message || 'Unable to retrieve products',
        },
      },
      { status: 500 }
    );
  }
}
