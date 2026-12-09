import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { loginSchema } from '@nexus/validators';
import { AuthUtils } from '@nexus/auth-utils';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await enforceRateLimit(req, 'auth-login', 20, 60);
    if (rateLimited) return rateLimited;
    const body = await req.json();
    const validated = loginSchema.parse(body);

    const result = await AuthService.loginCustomer(validated.email, validated.password);

    if (result.requiresVerification) {
      return NextResponse.json(
        {
          success: false,
          requiresVerification: true,
          email: result.email,
          error: {
            code: 'EMAIL_NOT_VERIFIED',
            message: result.message,
          },
        },
        { status: 403 }
      );
    }

    const response = NextResponse.json({
      success: true,
      data: { user: result.user, accessToken: result.accessToken },
    });

    // Set HttpOnly access token cookie
    if (result.accessToken) {
      response.cookies.set({
        name: 'accessToken',
        value: result.accessToken,
        ...AuthUtils.getCookieConfig(false),
      });
    }

    // Set HttpOnly refresh token cookie
    if (result.refreshToken) {
      response.cookies.set({
        name: 'refreshToken',
        value: result.refreshToken,
        ...AuthUtils.getCookieConfig(true),
      });
    }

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
