import { NextResponse } from 'next/server';
import { AgentOrchestratorService } from '@nexus/services';

export async function GET() {
  try {
    const items = await AgentOrchestratorService.getInventoryIntelligenceReport();
    return NextResponse.json({
      success: true,
      items,
      count: items.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
