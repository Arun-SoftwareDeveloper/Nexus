import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@nexus/services';
import { registerSchema } from '@nexus/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = registerSchema.parse(body);

    const result = await AuthService.registerCustomer(validated);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'REGISTRATION_FAILED',
          message: error.message || 'Registration failed',
        },
      },
      { status: 400 }
    );
  }
}
