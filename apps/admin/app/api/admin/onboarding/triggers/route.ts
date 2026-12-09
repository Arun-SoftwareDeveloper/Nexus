import { NextRequest, NextResponse } from 'next/server';
import { OnboardingTriggerService } from '@nexus/services';

export async function GET() {
  try {
    const triggers = await OnboardingTriggerService.getAllTriggers();
    return NextResponse.json({ success: true, triggers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await OnboardingTriggerService.saveTrigger(body);
    return NextResponse.json({ success: true, trigger: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const saved = await OnboardingTriggerService.saveTrigger(body);
    return NextResponse.json({ success: true, trigger: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Trigger ID required' }, { status: 400 });

    const deleted = await OnboardingTriggerService.deleteTrigger(id);
    return NextResponse.json({ success: true, deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
