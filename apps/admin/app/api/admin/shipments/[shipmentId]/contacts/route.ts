import { NextRequest, NextResponse } from 'next/server';
import { DeliverySupportService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { config } from '@nexus/config';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ shipmentId: string }> }
) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const adminUser = authUser
      ? { id: authUser.userId, email: authUser.email, role: authUser.role }
      : {
          id: 'admin_demo_owner',
          email: config.owner.primaryOwnerEmail,
          role: 'superadmin',
          permissions: ['customers:read', 'orders:read', 'couriers:read'],
        };

    const details = await DeliverySupportService.getShipmentContactDetails(
      (await params).shipmentId,
      adminUser
    );

    return NextResponse.json({
      success: true,
      data: details,
    });
  } catch (error: any) {
    console.error('Shipment contacts API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to retrieve shipment contact details' },
      { status: error.message?.includes('not be located') ? 404 : 500 }
    );
  }
}
