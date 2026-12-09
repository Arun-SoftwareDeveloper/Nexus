import { NextRequest, NextResponse } from 'next/server';
import { OnboardingTriggerService } from '@nexus/services';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { recipientEmail, recipientName, channel = 'EMAIL', subject, body: messageBody, triggerEvent } = body;

    if (!recipientEmail || !subject || !messageBody) {
      return NextResponse.json(
        { success: false, error: 'Recipient email, subject, and message body are required.' },
        { status: 400 }
      );
    }

    const log = await OnboardingTriggerService.manualSend({
      recipientEmail,
      recipientName,
      channel,
      subject,
      body: messageBody,
      triggerEvent,
    });

    return NextResponse.json({ success: true, log });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
