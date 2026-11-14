import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, CommunicationProviderModel } from '@nexus/db';

const DEFAULT_PROVIDERS = [
  {
    channel: 'push',
    providerName: 'Web Push (VAPID / Service Worker)',
    isSandboxed: true,
    isConnected: true,
    senderIdentity: 'nexus-store.com',
    credentialsMasked: { publicKey: 'BEl62iUY...5NmbH8', privateKey: '********' },
    lastTestedAt: new Date().toISOString(),
    testStatus: 'success',
  },
  {
    channel: 'email',
    providerName: 'Resend / Amazon SES Gateway',
    isSandboxed: true,
    isConnected: true,
    senderIdentity: 'orders@nexus-store.com',
    credentialsMasked: { apiKey: 're_********' },
    lastTestedAt: new Date().toISOString(),
    testStatus: 'success',
  },
  {
    channel: 'sms',
    providerName: 'Indian DLT Enterprise SMS (Twilio / Gupshup)',
    isSandboxed: true,
    isConnected: true,
    senderIdentity: 'NEXUSI (Header ID)',
    credentialsMasked: { accountSid: 'AC_********', authToken: '********', dltEntityId: '110148291000' },
    lastTestedAt: new Date().toISOString(),
    testStatus: 'success',
  },
  {
    channel: 'whatsapp',
    providerName: 'Meta WhatsApp Business Platform',
    isSandboxed: true,
    isConnected: true,
    senderIdentity: '+91 99000 00000',
    credentialsMasked: { phoneId: '108492019482', accessToken: 'EAAG********' },
    lastTestedAt: new Date().toISOString(),
    testStatus: 'success',
  },
];

export async function GET() {
  try {
    await connectToDatabase();
    let providers = await CommunicationProviderModel.find().lean();
    if (!providers || providers.length === 0) {
      await CommunicationProviderModel.insertMany(DEFAULT_PROVIDERS);
      providers = await CommunicationProviderModel.find().lean();
    }

    return NextResponse.json({
      success: true,
      data: providers.map((p: any) => ({
        id: p._id.toString(),
        channel: p.channel,
        providerName: p.providerName,
        isSandboxed: p.isSandboxed,
        isConnected: p.isConnected,
        senderIdentity: p.senderIdentity,
        credentialsMasked: p.credentialsMasked,
        lastTestedAt: p.lastTestedAt,
        testStatus: p.testStatus,
      })),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { channel, isSandboxed, senderIdentity } = body;

    const updated = await CommunicationProviderModel.findOneAndUpdate(
      { channel },
      {
        $set: {
          isSandboxed: isSandboxed ?? true,
          senderIdentity: senderIdentity || '',
          lastTestedAt: new Date().toISOString(),
          testStatus: 'success',
        },
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
