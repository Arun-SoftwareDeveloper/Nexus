import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, CampaignModel } from '@nexus/db';
import { CampaignOrchestratorService } from '@nexus/services';
import { AuthUtils } from '@nexus/auth-utils';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;

    const query: any = { tenantId };
    if (status) query.status = status;

    const campaigns = await CampaignModel.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: campaigns });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const authUser = AuthUtils.getAuthenticatedUser(req);
    const tenantId = req.headers.get('x-tenant-id') || authUser?.tenantId || 'trends';
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ success: false, error: 'Campaign name is required' }, { status: 400 });
    }

    const created = await CampaignOrchestratorService.createRegionalCampaign(
      tenantId,
      body,
      authUser ? {
        userId: authUser.userId,
        role: authUser.role,
        tenantId: authUser.tenantId || tenantId,
      } : undefined
    );

    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.message.includes('Unauthorized') ? 403 : 500 });
  }
}
