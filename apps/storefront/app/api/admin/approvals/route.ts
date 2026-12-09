import { NextRequest, NextResponse } from 'next/server';
import { AdminApprovalService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const data = await AdminApprovalService.getOwnerPendingApprovals();
    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.type === 'admin_registration') {
      const result = await AdminApprovalService.registerAdminAccount({
        email: body.email,
        password: body.password || 'Temporary@123',
        firstName: body.firstName,
        lastName: body.lastName,
        requestedRole: body.role || 'store_admin',
        requestedPermissions: body.permissions || ['orders:read'],
      });
      return NextResponse.json(result);
    }

    return NextResponse.json(
      { success: false, error: { message: 'Invalid approval request type.' } },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
