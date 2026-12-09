import { NextRequest, NextResponse } from 'next/server';
import { CourierSwitchRequestModel } from '@nexus/db';
import { CourierIntelligenceService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    const requests = await CourierSwitchRequestModel.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await AuthUtils.getAuthenticatedUser(req);
    const body = await req.json();

    const switchProposal = await CourierIntelligenceService.proposeCourierSwitch({
      region: body.region || 'Tamil Nadu',
      currentCourierCode: body.currentCourierCode || 'shiprocket',
      proposedCourierCode: body.proposedCourierCode || 'delhivery',
      triggerReason: body.triggerReason || 'Automated SLA optimization: on-time arrival variance detected.',
      financialImpact: body.financialImpact || 'Estimated ₹12 per shipment optimization (~₹36,000 monthly).',
      riskAssessment: body.riskAssessment || 'Low risk: Proven regional gateway coverage.',
      requestedBy: {
        id: authUser?.userId || 'admin_user',
        email: authUser?.email || 'logistics_admin@nexus.com',
        name: authUser?.email ? authUser.email.split('@')[0] : 'Logistics Manager',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Courier switch proposal created and submitted for Owner Approval.',
      data: switchProposal,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
