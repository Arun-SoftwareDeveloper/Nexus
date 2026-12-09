import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectToDatabase, UserModel, CampaignDeliveryModel } from '@nexus/db';
import { config } from '@nexus/config';
import { EmailService, NotificationService } from '@nexus/services';

type DemoChannel = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH';

function classifyRecipient(raw: string): {
  value: string;
  type: 'email' | 'phone' | 'invalid';
} {
  const trimmed = raw.trim();
  if (!trimmed) return { value: '', type: 'invalid' };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { value: trimmed.toLowerCase(), type: 'email' };
  }
  const digits = trimmed.replace(/[\s\-()]/g, '');
  if (/^\+?[0-9]{10,15}$/.test(digits)) {
    const normalized = digits.startsWith('+')
      ? digits
      : digits.length === 10
        ? `+91${digits}`
        : `+${digits}`;
    return { value: normalized, type: 'phone' };
  }
  return { value: trimmed, type: 'invalid' };
}

async function sendTwilioSmsIfConfigured(to: string, from: string, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_FROM_NUMBER || from;

  if (!sid || !token || !twilioFrom || sid.includes('placeholder') || token.includes('placeholder')) {
    return { sentLive: false, provider: 'nexus_sms_sandbox', sid: `sim_sms_${Date.now()}` };
  }

  try {
    const auth = Buffer.from(`${sid}:${token}`).toString('base64');
    const form = new URLSearchParams({ To: to, From: twilioFrom, Body: body });
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: form.toString(),
    });
    const json: any = await res.json();
    if (res.ok && json.sid) {
      return { sentLive: true, provider: 'twilio_live', sid: json.sid };
    }
    return {
      sentLive: false,
      provider: 'twilio_error_fallback',
      sid: `err_sms_${Date.now()}`,
      error: json?.message || `HTTP ${res.status}`,
    };
  } catch (err: any) {
    return {
      sentLive: false,
      provider: 'twilio_error_fallback',
      sid: `err_sms_${Date.now()}`,
      error: err?.message,
    };
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();

    const combinedRaw = [
      String(body.recipients || ''),
      String(body.manualEmail || ''),
      String(body.manualPhone || ''),
    ]
      .filter(Boolean)
      .join(',');

    const parsedList = Array.from(
      new Set(
        combinedRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

    if (parsedList.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Please enter at least 1 email address or mobile number.' },
        { status: 400 }
      );
    }

    if (parsedList.length > 5) {
      return NextResponse.json(
        { success: false, error: 'Demo trigger allows a maximum of 5 recipients at once.' },
        { status: 400 }
      );
    }

    const requestedChannels: DemoChannel[] =
      Array.isArray(body.channels) && body.channels.length > 0
        ? body.channels
        : ['EMAIL', 'SMS', 'WHATSAPP'];

    const subject = String(body.subject || 'NEXUS Exclusive Update');
    const message = String(body.message || 'Greetings from NEXUS Atelier!');
    const templateId = String(body.templateId || 'custom_demo');
    const couponCode = body.couponCode ? String(body.couponCode) : undefined;

    const emailSender = config.email.from || 'nexusoperations001@gmail.com';
    const smsSender = config.messaging.smsSenderNumber || '+916381873526';
    const whatsappSender = config.messaging.whatsappSenderNumber || '+916381873526';

    const receipts: Array<Record<string, unknown>> = [];

    for (const raw of parsedList) {
      const classified = classifyRecipient(raw);
      if (classified.type === 'invalid') {
        receipts.push({
          recipient: raw,
          type: 'invalid',
          mappedUser: null,
          channelsTriggered: [],
          sender: null,
          status: 'SKIPPED_INVALID',
          provider: 'validation',
          timestamp: new Date().toISOString(),
        });
        continue;
      }

      const mappedUser: any = await UserModel.findOne(
        classified.type === 'email'
          ? { email: classified.value }
          : { phone: { $in: [classified.value, classified.value.replace(/^\+91/, '')] } }
      )
        .select('_id firstName lastName email phone')
        .lean();

      const recipientName = mappedUser
        ? `${mappedUser.firstName || ''} ${mappedUser.lastName || ''}`.trim() || 'Valued Guest'
        : 'Demo Recipient';

      if (classified.type === 'email') {
        const activeChannels = requestedChannels.filter((c) => c === 'EMAIL' || c === 'PUSH');
        const effectiveChannels =
          activeChannels.length > 0 ? activeChannels : (['EMAIL'] as DemoChannel[]);

        const emailResult = await EmailService.sendEmail({
          to: classified.value,
          subject,
          category: 'notification',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #E8E8E4; border-radius: 16px; overflow: hidden;">
              <div style="background: #1A1A2E; padding: 24px; text-align: center;">
                <span style="color: #E8C547; font-size: 20px; font-weight: 800; letter-spacing: 3px;">NEXUS</span>
                <p style="color: #9ca3af; font-size: 11px; margin: 4px 0 0;">Live Campaign & Notification Demo</p>
              </div>
              <div style="padding: 28px;">
                <h2 style="color: #1A1A2E; font-size: 18px; margin-top: 0;">${subject}</h2>
                <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">Hello ${recipientName},</p>
                <p style="color: #4A4A4A; font-size: 14px; line-height: 1.6;">${message}</p>
                ${
                  couponCode
                    ? `<div style="margin: 20px 0; padding: 14px; background: #FAFAF8; border: 1px dashed #E8C547; border-radius: 12px; text-align: center;">
                        <span style="font-size: 11px; color: #6B6B6B; display: block;">USE CODE AT CHECKOUT</span>
                        <strong style="font-size: 20px; letter-spacing: 3px; color: #1A1A2E;">${couponCode}</strong>
                      </div>`
                    : ''
                }
                <p style="color: #888; font-size: 11px; margin-top: 24px;">Sent from ${emailSender} &bull; Template: ${templateId}</p>
              </div>
            </div>
          `,
          text: `${subject}\n\nHello ${recipientName},\n${message}${couponCode ? `\nCode: ${couponCode}` : ''}`,
        });

        await CampaignDeliveryModel.create({
          campaignId: `demo_${templateId}`,
          userId: mappedUser?._id?.toString() || 'demo_guest',
          recipientContact: classified.value,
          channel: 'email',
          category: 'promotional',
          status: emailResult.success ? 'sent' : 'failed',
          idempotencyKey: `demo_${crypto.randomUUID()}`,
          providerResponse: {
            provider: emailResult.provider,
            messageId: emailResult.messageId,
            sender: emailSender,
          },
          sentAt: new Date().toISOString(),
        });

        receipts.push({
          recipient: classified.value,
          type: 'email',
          mappedUser: mappedUser ? `${recipientName} (${mappedUser.email})` : 'Manual Email Recipient',
          channelsTriggered: effectiveChannels,
          sender: emailSender,
          status: emailResult.provider === 'console_sandbox' ? 'SANDBOX_LOGGED' : 'SENT_LIVE',
          provider: emailResult.provider,
          messageId: emailResult.messageId,
          timestamp: new Date().toISOString(),
        });
      } else {
        const phoneChannels = requestedChannels.filter(
          (c) => c === 'SMS' || c === 'WHATSAPP' || c === 'PUSH'
        );
        const effectiveChannels =
          phoneChannels.length > 0 ? phoneChannels : (['SMS', 'WHATSAPP'] as DemoChannel[]);
        const smsText = `${subject}: ${message}${couponCode ? ` Code: ${couponCode}` : ''}`;

        const smsOutcome = await sendTwilioSmsIfConfigured(
          classified.value,
          smsSender,
          smsText
        );

        await NotificationService.dispatch({
          userId: mappedUser?._id?.toString() || 'demo_guest',
          recipientContact: classified.value,
          title: subject,
          body: smsText,
          category: 'promotional',
          channels: effectiveChannels.map((c) => c.toLowerCase()) as any,
          couponCode,
          campaignId: `demo_${templateId}`,
        }).catch(() => {});

        await CampaignDeliveryModel.create({
          campaignId: `demo_${templateId}`,
          userId: mappedUser?._id?.toString() || 'demo_guest',
          recipientContact: classified.value,
          channel: effectiveChannels.includes('WHATSAPP') ? 'whatsapp' : 'sms',
          category: 'promotional',
          status: smsOutcome.sentLive ? 'sent' : 'queued',
          idempotencyKey: `demo_${crypto.randomUUID()}`,
          providerResponse: {
            provider: smsOutcome.provider,
            sid: smsOutcome.sid,
            sender: effectiveChannels.includes('WHATSAPP') ? whatsappSender : smsSender,
            error: smsOutcome.error,
          },
          sentAt: new Date().toISOString(),
        });

        receipts.push({
          recipient: classified.value,
          type: 'phone',
          mappedUser: mappedUser
            ? `${recipientName} (${mappedUser.phone || classified.value})`
            : 'Manual Mobile Recipient',
          channelsTriggered: effectiveChannels,
          sender: effectiveChannels.includes('WHATSAPP') ? whatsappSender : smsSender,
          status: smsOutcome.sentLive ? 'SENT_LIVE' : 'SANDBOX_LOGGED',
          provider: smsOutcome.provider,
          messageId: smsOutcome.sid,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        totalProcessed: receipts.length,
        senderConfig: {
          emailSender,
          smsSender,
          whatsappSender,
        },
        receipts,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to trigger demo notifications' },
      { status: 500 }
    );
  }
}
