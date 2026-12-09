import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectToDatabase, OrderModel, ProductModel, IdempotencyKeyModel, OutboxEventModel } from '@nexus/db';
import { config } from '@nexus/config';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    // 1. Verify HMAC-SHA256 signature
    if (config.payments.razorpayWebhookSecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', config.payments.razorpayWebhookSecret)
        .update(rawBody)
        .digest('hex');

      const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
      const receivedBuffer = Buffer.from(signature, 'utf8');
      const isValid =
        expectedBuffer.length === receivedBuffer.length &&
        crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

      if (!isValid) {
        console.warn('[Razorpay Webhook] Invalid HMAC signature detected.');
        return NextResponse.json({ success: false, message: 'Invalid signature' }, { status: 400 });
      }
    }

    const event = JSON.parse(rawBody);
    console.log(`[Razorpay Webhook Event]: ${event.event}`);

    await connectToDatabase();

    // 1b. Webhook Event Deduplication (at-least-once webhook delivery protection)
    const paymentEntityId = event.payload?.payment?.entity?.id || event.payload?.order?.entity?.id || '';
    const webhookEventId =
      req.headers.get('x-razorpay-event-id') ||
      (event.event && paymentEntityId ? `${event.event}:${paymentEntityId}` : '');

    if (webhookEventId) {
      try {
        await IdempotencyKeyModel.create({
          scope: 'razorpay_webhook',
          key: webhookEventId,
          status: 'COMPLETED',
        });
      } catch (dupErr: any) {
        if (dupErr?.code === 11000) {
          return NextResponse.json({ success: true, deduplicated: true });
        }
        throw dupErr;
      }
    }

    // 2. Handle payment captured
    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;
      const paymentId = paymentEntity?.id;

      if (orderId) {
        const order = await OrderModel.findOne({ razorpayOrderId: orderId });
        if (order && order.paymentStatus !== 'paid') {
          order.paymentStatus = 'paid';
          order.status = 'confirmed';
          order.razorpayPaymentId = paymentId;
          order.statusHistory.push({
            status: 'confirmed',
            timestamp: new Date(),
            actorType: 'system',
            reason: `Webhook confirmed payment captured (${paymentId})`,
          });

          // Decrement stock
          for (const item of order.items) {
            await ProductModel.updateOne(
              { _id: item.productId, 'variants.sku': item.sku },
              { $inc: { 'variants.$.stock': -item.quantity, totalSold: item.quantity } }
            );
          }

          await order.save();
        }
      }
    }

    // 3. Handle payment failed
    if (event.event === 'payment.failed') {
      const paymentEntity = event.payload?.payment?.entity;
      const orderId = paymentEntity?.order_id;

      if (orderId) {
        const order = await OrderModel.findOne({ razorpayOrderId: orderId });
        if (order) {
          order.paymentStatus = 'failed';
          order.statusHistory.push({
            status: order.status,
            timestamp: new Date(),
            actorType: 'system',
            reason: `Webhook reported payment failure: ${paymentEntity?.error_description || 'Unknown'}`,
          });
          await order.save();
        }
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error: any) {
    console.error('[Razorpay Webhook Error]:', error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
