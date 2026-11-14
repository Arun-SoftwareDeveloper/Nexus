import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, CampaignModel } from '@nexus/db';
import { CampaignService } from '@nexus/services';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const campaign = await CampaignModel.findById(id).lean();
    if (!campaign) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: {
        id: (campaign as any)._id.toString(),
        ...campaign,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await req.json();
    const updated = await CampaignService.saveCampaign({ ...body, id });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    await CampaignModel.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'Campaign deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await req.json();
    const action = body.action; // 'execute', 'send_test', 'pause', 'resume', 'cancel'

    switch (action) {
      case 'send_test': {
        const testRes = await CampaignService.sendTestNotification(id, {
          userId: body.userId || 'admin_test_user',
          email: body.email || 'admin@demo.com',
          phone: body.phone || '+919900000000',
        });
        return NextResponse.json({ success: true, data: testRes });
      }

      case 'execute': {
        const result = await CampaignService.executeCampaign(id);
        return NextResponse.json({ success: true, data: result });
      }

      case 'pause': {
        const paused = await CampaignModel.findByIdAndUpdate(id, { status: 'paused' }, { new: true });
        return NextResponse.json({ success: true, data: paused });
      }

      case 'resume': {
        const resumed = await CampaignModel.findByIdAndUpdate(id, { status: 'running' }, { new: true });
        return NextResponse.json({ success: true, data: resumed });
      }

      case 'cancel': {
        const cancelled = await CampaignModel.findByIdAndUpdate(id, { status: 'cancelled' }, { new: true });
        return NextResponse.json({ success: true, data: cancelled });
      }

      default:
        return NextResponse.json({ success: false, error: 'Unknown campaign action' }, { status: 400 });
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
