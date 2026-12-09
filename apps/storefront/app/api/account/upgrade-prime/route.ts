import { NextRequest, NextResponse } from 'next/server';
import { VirtualTryOnService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';
import { connectToDatabase, UserModel } from '@nexus/db';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    let userId = authUser?.userId;

    if (!userId) {
      // Demo fallback: if customer is testing with demo account or guest
      let body: any = {};
      try {
        body = await req.json();
      } catch (e) {
        body = {};
      }

      if (body.email) {
        const user = await UserModel.findOne({ email: body.email.toLowerCase() });
        if (user) {
          userId = user._id.toString();
        }
      } else {
        // Fallback to customer@demo.com if present
        const demoUser = await UserModel.findOne({ email: 'customer@demo.com' });
        if (demoUser) {
          userId = demoUser._id.toString();
        }
      }
    }

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please sign in or provide an email to activate NEXUS Prime.',
        },
        { status: 401 }
      );
    }

    const result = await VirtualTryOnService.upgradeUserToPrime(userId);

    return NextResponse.json({
      success: true,
      isPrime: true,
      message: result.message,
    });
  } catch (error: any) {
    console.error('Upgrade prime API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to upgrade to Prime' },
      { status: 500 }
    );
  }
}
