import { NextResponse } from 'next/server';

export async function GET() {
  // Return standard WebPush VAPID public key (or default demo key)
  const publicKey =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ||
    'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5NmbH8';

  return NextResponse.json({
    success: true,
    data: {
      publicKey,
    },
  });
}
