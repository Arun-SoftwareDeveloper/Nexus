import { NextRequest, NextResponse } from 'next/server';
import { CacheService } from '@nexus/cache';

export async function enforceRateLimit(
  req: NextRequest,
  namespace: string,
  limit: number,
  windowSeconds: number
): Promise<NextResponse | null> {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';
  const result = await CacheService.checkRateLimit(`${namespace}:${ip}`, limit, windowSeconds);

  if (!result.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again shortly.',
        },
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000))),
          'X-RateLimit-Remaining': String(result.remaining),
        },
      }
    );
  }

  return null;
}
