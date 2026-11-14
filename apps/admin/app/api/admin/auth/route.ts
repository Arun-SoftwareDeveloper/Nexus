import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { adminLoginSchema } from '@nexus/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = adminLoginSchema.parse(body);

    const result = await AuthService.loginAdmin(validated.email, validated.password);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'ADMIN_AUTH_FAILED',
          message: error.message || 'Admin authentication failed',
        },
      },
      { status: 401 }
    );
  }
}
