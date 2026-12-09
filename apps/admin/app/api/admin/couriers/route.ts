import { NextRequest, NextResponse } from 'next/server';
import { CourierProviderModel } from '@nexus/db';
import { CourierOrchestratorService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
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
