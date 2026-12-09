import { NextRequest, NextResponse } from 'next/server';
import { CourierProviderModel } from '@nexus/db';
import { CourierOrchestratorService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const authUser = await AuthUtils.getAuthenticatedUser(req);
    // Note: In development or testing, allow inspect or verify token
    const summary = CourierOrchestratorService.getConnectedProvidersSummary();
    const providers = await CourierProviderModel.find().lean();

    return NextResponse.json({
      success: true,
      data: {
        summary,
        providers,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}
