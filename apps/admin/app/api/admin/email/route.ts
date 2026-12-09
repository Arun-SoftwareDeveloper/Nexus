import { NextRequest, NextResponse } from 'next/server';
import { EmailService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email') || undefined;
    const outbox = EmailService.getOutbox(email);

    return NextResponse.json({
      success: true,
      data: {
        totalDispatched: outbox.length,
        activeProviders: {
          gmailSmtpConfigured: Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD),
          resendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.length > 10),
          activeSender: process.env.EMAIL_FROM || process.env.GMAIL_USER || 'onboarding@resend.dev',
          primaryOwner: process.env.PRIMARY_OWNER_EMAIL || 'arunramasamy1711@gmail.com',
        },
        emails: outbox,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const targetEmail = (body.to || 'arunramasamy1711@gmail.com').trim();
    const type = body.type || 'order_confirmation';

    let result;

    if (type === 'order_confirmation') {
      const orderNumber = `NX-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      result = await EmailService.sendOrderConfirmation(targetEmail, 'Arun Ramasamy', {
        orderNumber,
        itemsCount: 2,
        grandTotalPaise: 849900,
        shippingCity: 'Bengaluru',
        estimatedDelivery: 'Tomorrow, 2:00 PM via BlueDart Express',
      });
    } else {
      const dummyOtp = `${Math.floor(100000 + Math.random() * 900000)}`;
      result = await EmailService.sendVerificationEmail(
        targetEmail,
        'Arun Ramasamy',
        `tok_${Date.now()}`,
        dummyOtp
      );
    }

    return NextResponse.json({
      success: true,
      message: `Email trigger initiated for ${targetEmail}`,
      details: result,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
