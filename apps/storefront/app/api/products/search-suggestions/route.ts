import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const user = AuthUtils.getAuthenticatedUser(req);

    const result = await ProductService.getSearchSuggestions(query, user?.userId);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      {
        headers: {
          'Cache-Control': user
            ? 'private, no-cache, no-store'
            : 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'SEARCH_SUGGESTIONS_FAILED',
          message: error.message || 'Unable to retrieve search suggestions',
        },
      },
      { status: 500 }
    );
  }
}
