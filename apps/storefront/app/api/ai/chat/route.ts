import { NextRequest, NextResponse } from 'next/server';
import { AiService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Message is required' },
      }, { status: 400 });
    }

    const response = await AiService.chatWithCopilot(message);

    return NextResponse.json({
      success: true,
      data: response,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'AI_CHAT_FAILED', message: error.message },
    }, { status: 500 });
  }
}
