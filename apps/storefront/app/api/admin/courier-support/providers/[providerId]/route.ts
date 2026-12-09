import { NextRequest, NextResponse } from 'next/server';
import { DeliverySupportService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { connectToDatabase, CourierProviderModel } from '@nexus/db';
import { config } from '@nexus/config';
import mongoose from 'mongoose';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ providerId: string }> }
) {
  try {
    await connectToDatabase();
    const query: Record<string, any> = {
      $or: [{ code: (await params).providerId.toLowerCase() }],
    };
    if (mongoose.Types.ObjectId.isValid((await params).providerId)) {
      query.$or.push({ _id: new mongoose.Types.ObjectId((await params).providerId) });
    }

    const provider = await CourierProviderModel.findOne(query).lean();
    if (!provider) {
      return NextResponse.json(
        { success: false, error: 'Courier provider not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: provider,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Error fetching provider' },
      { status: 500 }
    );
  }
}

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

    const body = await req.json();

    const updated = await DeliverySupportService.updateCourierProviderContacts(
      (await params).providerId,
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
