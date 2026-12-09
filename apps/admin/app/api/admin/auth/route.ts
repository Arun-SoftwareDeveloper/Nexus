import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { adminLoginSchema } from '@nexus/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = adminLoginSchema.parse(body);

    const result = await AuthService.loginAdmin(validated.email, validated.password);

    const res = NextResponse.json({
      success: true,
      data: result,
    });

    if (result?.accessToken) {
      res.cookies.set('accessToken', result.accessToken, AuthUtils.getCookieConfig(false));
    }

    return res;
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

export async function DELETE() {
  const res = NextResponse.json({ success: true, message: 'Logged out' });
  res.cookies.delete('accessToken');
  res.cookies.delete('refreshToken');
  return res;
}
