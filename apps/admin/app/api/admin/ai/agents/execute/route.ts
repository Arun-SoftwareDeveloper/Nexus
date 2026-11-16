import { NextRequest, NextResponse } from 'next/server';
import { AgentOrchestratorService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, agentType = 'auto', actor } = body;

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Prompt is required and must be a string.' },
        { status: 400 }
      );
    }

    const defaultActor = actor || {
      id: 'admin_demo_01',
      role: 'admin',
      email: 'admin@demo.com',
      name: 'Operations Administrator',
    };

    const result = await AgentOrchestratorService.executeQuery(prompt, agentType, defaultActor);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Agent execution error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal agent error' },
      { status: 500 }
    );
  }
}
