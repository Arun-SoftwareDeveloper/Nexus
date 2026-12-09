import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { enforceRateLimit } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  try {
    const rateLimited = await enforceRateLimit(req, 'try-on-generate', 10, 60);
    if (rateLimited) return rateLimited;
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();
    const {
      personImage,
      productId,
      selectedSize = 'M',
      selectedColor = 'Default',
      sessionId = `session_${Date.now()}`,
      userId = authUser?.userId,
      consentGiven = true,
    } = body;

    if (!personImage) {
      return NextResponse.json(
        { success: false, error: 'A valid customer photograph is required.' },
        { status: 400 }
      );
    }

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required.' },
        { status: 400 }
      );
    }

    if (!consentGiven) {
      return NextResponse.json(
        {
          success: false,
          error: 'Explicit consent is required to process photographs for virtual try-on.',
        },
        { status: 400 }
      );
    }

    const result = await VirtualTryOnService.initializeTryOn({
      personImage,
      productId,
      selectedSize,
      selectedColor,
      sessionId,
      userId: userId || authUser?.userId,
      consentGiven: Boolean(consentGiven),
    });

    if (!result.success) {
      const statusCode = (result as any).quotaExceeded ? 403 : 400;
      return NextResponse.json(
        { success: false, error: result.error, quotaExceeded: (result as any).quotaExceeded },
        { status: statusCode }
      );
    }

    return NextResponse.json({
      success: true,
      jobId: result.jobId,
      record: result.record,
    });
  } catch (error: any) {
    console.error('Try-on generate API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal try-on server error' },
      { status: 500 }
    );
  }
}
