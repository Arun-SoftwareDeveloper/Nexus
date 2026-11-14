import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, FeatureFlagModel } from '@nexus/db';

const DEFAULT_FLAGS = [
  { key: 'ai_copilot_assistant', description: 'Interactive AI shopping copilot drawer', isEnabled: true, category: 'ai' },
  { key: 'ai_outfit_builder', description: 'AI mix and match outfit builder', isEnabled: true, category: 'ai' },
  { key: 'live_video_shopping', description: 'Live video commerce streaming events', isEnabled: true, category: 'commerce' },
  { key: 'multi_currency_selector', description: 'Multi-currency conversion (USD, EUR, GBP, AED)', isEnabled: true, category: 'commerce' },
  { key: 'membership_loyalty_club', description: 'Bronze, Silver, Gold, Platinum rewards', isEnabled: true, category: 'marketing' },
  { key: 'multi_warehouse_routing', description: 'Intelligent multi-hub warehouse dispatch', isEnabled: true, category: 'logistics' },
  { key: 'marketplace_vendor_portal', description: 'Third-party vendor catalog onboarding', isEnabled: false, category: 'commerce' },
];

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    let flags = await FeatureFlagModel.find({}).lean();

    if (flags.length === 0) {
      await FeatureFlagModel.insertMany(DEFAULT_FLAGS);
      flags = await FeatureFlagModel.find({}).lean();
    }

    return NextResponse.json({
      success: true,
      data: flags,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'FEATURE_FLAGS_GET_FAILED', message: error.message },
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { key, isEnabled } = await req.json();

    if (!key || isEnabled === undefined) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Key and isEnabled status required' },
      }, { status: 400 });
    }

    await connectToDatabase();
    const updated = await FeatureFlagModel.findOneAndUpdate(
      { key },
      { isEnabled, updatedAt: new Date() },
      { new: true, upsert: true }
    );

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'FLAG_UPDATE_FAILED', message: error.message },
    }, { status: 400 });
  }
}
