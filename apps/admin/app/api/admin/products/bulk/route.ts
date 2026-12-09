import { NextRequest, NextResponse } from 'next/server';
import { ProductService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const adminUser = AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();
    const { productIds, action, data } = body;

    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Product IDs array is required.' },
        { status: 400 }
      );
    }

    if (!action) {
      return NextResponse.json(
        { success: false, error: 'Bulk action is required.' },
        { status: 400 }
      );
    }

    const result = await ProductService.bulkUpdateAdminProducts({
      productIds,
      action,
      data,
      actorEmail: adminUser?.email || 'admin@nexus.com',
    });

    return NextResponse.json({
      success: true,
      message: `Successfully executed bulk ${action} on ${result.modifiedCount} products.`,
      result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Bulk operation failed',
      },
      { status: 500 }
    );
  }
}
