import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { loginSchema } from '@nexus/validators';
import { AuthUtils } from '@nexus/auth-utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = loginSchema.parse(body);

    const result = await AuthService.loginCustomer(validated.email, validated.password);

    const response = NextResponse.json({
      success: true,
      data: { user: result.user, accessToken: result.accessToken },
    });

    // Set HttpOnly refresh token cookie
    response.cookies.set({
      name: 'refreshToken',
      value: result.refreshToken,
      ...AuthUtils.getCookieConfig(true),
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'AUTH_FAILED',
          message: error.message || 'Authentication failed',
        },
      },
      { status: 401 }
    );
  }
}
