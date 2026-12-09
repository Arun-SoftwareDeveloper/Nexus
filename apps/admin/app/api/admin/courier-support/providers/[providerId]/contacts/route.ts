import { NextRequest, NextResponse } from 'next/server';
import { DeliverySupportService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { config } from '@nexus/config';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ providerId: string }> }
) {
  try {
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const adminUser = authUser
      ? { id: authUser.userId, email: authUser.email, role: authUser.role }
      : {
          id: 'admin_owner',
          email: config.owner.primaryOwnerEmail,
          role: 'superadmin',
        };

    const { providerId } = await params;
    const body = await req.json();

    const updated = await DeliverySupportService.updateCourierProviderContacts(
      providerId,
      body,
      adminUser
    );

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Courier support contacts updated and verified successfully.',
    });
  } catch (error: any) {
    const status = error.message?.includes('Access denied') ? 403 : 500;
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to update courier contacts' },
      { status }
    );
  }
}
