import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, AdminUserModel } from '@nexus/db';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectToDatabase();
    const adminUsers = await AdminUserModel.find({}, { passwordHash: 0, mfaSecret: 0, mfaBackupCodes: 0 })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: adminUsers,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { email, password, firstName, lastName, role, permissions } = body;

    if (!email || !password || !firstName || !lastName || !role) {
      return NextResponse.json(
        { success: false, error: 'Email, password, firstName, lastName, and role are required' },
        { status: 400 }
      );
    }

    const existing = await AdminUserModel.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An admin user with this email already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin = await AdminUserModel.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      firstName,
      lastName,
      role,
      permissions: permissions || ['products:read', 'orders:read', 'customers:read'],
      isActive: true,
      isMfaEnabled: false,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: newAdmin._id,
        email: newAdmin.email,
        firstName: newAdmin.firstName,
        lastName: newAdmin.lastName,
        role: newAdmin.role,
        permissions: newAdmin.permissions,
        createdAt: newAdmin.createdAt,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
