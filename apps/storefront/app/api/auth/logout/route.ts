import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const response = NextResponse.json({
    success: true,
    data: { message: 'Logged out successfully' },
  });

  // Clear HTTP-only cookies
  for (const cookieName of ['refreshToken', 'accessToken', 'token', 'nexus_token']) {
    response.cookies.set({
      name: cookieName,
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    });
  }

  return response;
}
