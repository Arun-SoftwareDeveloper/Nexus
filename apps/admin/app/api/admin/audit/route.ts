import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, AuditLogModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const logs = await AuditLogModel.find({}).sort({ timestamp: -1 }).limit(100).lean();
    return NextResponse.json({ success: true, data: logs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'AUDIT_GET_FAILED', message: error.message } }, { status: 500 });
  }
}
