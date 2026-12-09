import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, OnboardingPreferenceModel } from '@nexus/db';

export async function GET() {
  try {
    await connectToDatabase();
    let pref = await OnboardingPreferenceModel.findOne({ scope: 'PLATFORM' });
    if (!pref) {
      pref = await OnboardingPreferenceModel.create({
        scope: 'PLATFORM',
        defaultChannel: 'EMAIL',
        enabledChannels: ['EMAIL', 'WHATSAPP', 'SMS', 'IN_APP', 'PUSH'],
        frequencyLimitHours: 24,
        allowAutomatedFollowups: true,
        preferredLanguage: 'en',
      });
    }
    return NextResponse.json({ success: true, preference: pref });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const updated = await OnboardingPreferenceModel.findOneAndUpdate(
      { scope: 'PLATFORM' },
      { $set: body },
      { new: true, upsert: true }
    );
    return NextResponse.json({ success: true, preference: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
