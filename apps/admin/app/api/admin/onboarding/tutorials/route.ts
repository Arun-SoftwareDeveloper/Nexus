import { NextRequest, NextResponse } from 'next/server';
import { OnboardingService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const audience = (searchParams.get('audience') as any) || undefined;
    const moduleName = (searchParams.get('module') as any) || undefined;

    const tutorials = await OnboardingService.getTutorials({ audience, module: moduleName, isActiveOnly: false });
    return NextResponse.json({ success: true, tutorials });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const created = await OnboardingService.createTutorial(body);
    return NextResponse.json({ success: true, tutorial: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) return NextResponse.json({ success: false, error: 'Tutorial ID required' }, { status: 400 });

    const updated = await OnboardingService.updateTutorial(id, updates);
    return NextResponse.json({ success: true, tutorial: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'Tutorial ID required' }, { status: 400 });

    const deleted = await OnboardingService.deleteTutorial(id);
    return NextResponse.json({ success: true, deleted });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
