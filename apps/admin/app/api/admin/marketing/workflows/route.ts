import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@nexus/db';
import { AutomationEngineService } from '@nexus/services';

export async function GET() {
  try {
    await connectToDatabase();
    const workflows = await AutomationEngineService.getWorkflows();
    return NextResponse.json({ success: true, data: workflows });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();

    if (!body.name || !body.triggerEvent) {
      return NextResponse.json({ success: false, error: 'Workflow name and triggerEvent are required' }, { status: 400 });
    }

    const saved = await AutomationEngineService.saveWorkflow(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
