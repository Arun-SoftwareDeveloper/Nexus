import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, SystemSettingModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const settings = await SystemSettingModel.find({}).lean();
    return NextResponse.json({ success: true, data: settings });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SETTINGS_GET_FAILED', message: error.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await connectToDatabase();

    // Check if it's a single key update or bulk key-value dictionary
    if (body.key && body.value !== undefined) {
      const setting = await SystemSettingModel.findOneAndUpdate(
        { key: body.key },
        { key: body.key, value: body.value, description: body.description, updatedAt: new Date() },
        { upsert: true, new: true }
      );
      return NextResponse.json({ success: true, data: setting });
    }

    // Bulk settings update
    const saved = [];
    for (const [key, value] of Object.entries(body)) {
      const s = await SystemSettingModel.findOneAndUpdate(
        { key },
        { key, value, updatedAt: new Date() },
        { upsert: true, new: true }
      );
      saved.push(s);
    }

    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SETTINGS_UPDATE_FAILED', message: error.message } }, { status: 400 });
  }
}

export const PATCH = POST;
