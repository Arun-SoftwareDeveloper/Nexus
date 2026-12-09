import { NextRequest, NextResponse } from 'next/server';

const DEV_ACCESS_SECRET = 'dev-access-secret-32-chars-long-minimum-fallback';
const ALLOWED_ADMIN_ROLES = new Set([
  'superadmin',
  'super_admin',
  'admin',
  'staff',
  'manager',
  'ops',
  'ceo',
]);

function base64UrlToUint8Array(input: string): Uint8Array {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function verifyJwtEdge(token: string): Promise<{ sub?: string; role?: string; exp?: number } | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;

    const secret =
      process.env.JWT_ACCESS_SECRET ||
      (process.env.NODE_ENV === 'production' ? '' : DEV_ACCESS_SECRET);
    if (!secret) return null;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const data = encoder.encode(`${headerB64}.${payloadB64}`);
    const signature = base64UrlToUint8Array(sigB64);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      signature.buffer as ArrayBuffer,
      data
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(base64UrlToUint8Array(payloadB64));
    const payload = JSON.parse(payloadJson);
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function extractToken(req: NextRequest): string | null {
  const auth = req.headers.get('authorization');
  if (auth?.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token) return token;
  }
  return (
    req.cookies.get('accessToken')?.value ||
    req.cookies.get('token')?.value ||
    req.cookies.get('nexus_token')?.value ||
    null
  );
}

function applySecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname === '/favicon.ico' ||
    pathname === '/api/health' ||
    pathname === '/api/admin/auth' ||
    pathname.startsWith('/auth/login')
  ) {
    return applySecurityHeaders(NextResponse.next());
  }

  const token = extractToken(req);
  const payload = token ? await verifyJwtEdge(token) : null;
  const role = String(payload?.role || '').toLowerCase();

  if (pathname.startsWith('/api/')) {
    if (!payload) {
      return applySecurityHeaders(
        NextResponse.json(
          {
            success: false,
            error: {
              code: 'UNAUTHORIZED',
              message: 'Admin authentication required.',
            },
          },
          { status: 401 }
        )
      );
    }

    if (!ALLOWED_ADMIN_ROLES.has(role)) {
      return applySecurityHeaders(
        NextResponse.json(
          {
            success: false,
            error: {
              code: 'FORBIDDEN',
              message: 'Insufficient administrative privileges.',
            },
          },
          { status: 403 }
        )
      );
    }

    return applySecurityHeaders(NextResponse.next());
  }

  if (!payload || !ALLOWED_ADMIN_ROLES.has(role)) {
    const loginUrl = new URL('/auth/login', req.url);
    loginUrl.searchParams.set('next', pathname);
    return applySecurityHeaders(NextResponse.redirect(loginUrl));
  }

  return applySecurityHeaders(NextResponse.next());
}

export const config = {
  runtime: 'nodejs',
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
