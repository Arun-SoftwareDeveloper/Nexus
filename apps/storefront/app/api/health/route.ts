import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export async function GET() {
  const dbState = mongoose.connection.readyState;
  return NextResponse.json(
    {
      status: 'ok',
      service: 'nexus-storefront',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected',
    },
    { status: 200 }
  );
}
