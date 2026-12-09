import { NextRequest, NextResponse } from 'next/server';
import {
  connectToDatabase,
  CourierWebhookEventModel,
  ShipmentModel,
  OrderModel,
} from '@nexus/db';
import crypto from 'crypto';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  try {
    await connectToDatabase();
    const provider = (await params).provider.toLowerCase();
    const payload = await req.json();

    const awbCode = payload.awb || payload.tracking_number || payload.awbCode || 'UNKNOWN';
    const eventType = payload.current_status || payload.status || payload.event || 'UPDATE';
    const eventId = payload.event_id || `${provider}_${awbCode}_${eventType}_${Date.now()}`;

    // IDEMPOTENCY CHECK: prevent duplicate processing
    const existing = await CourierWebhookEventModel.findOne({ eventId });
    if (existing) {
      return NextResponse.json({
        success: true,
        message: 'Event already processed (Idempotent ignore)',
        duplicate: true,
      });
    }

    const webhookRecord = await CourierWebhookEventModel.create({
      eventId,
      provider,
      awbCode,
      eventType,
      payload,
      processed: false,
    });

    // Update shipment if exists
    const shipment = await ShipmentModel.findOne({ awbCode });
    if (shipment) {
      const normalizedStatus = eventType.toLowerCase().includes('deliv')
        ? 'delivered'
        : eventType.toLowerCase().includes('out')
        ? 'out_for_delivery'
        : eventType.toLowerCase().includes('rto')
        ? 'rto_initiated'
        : 'in_transit';

      shipment.status = normalizedStatus as any;
      shipment.trackingEvents.push({
        timestamp: new Date(),
        status: normalizedStatus,
        location: payload.location || payload.city || 'Carrier Sort Facility',
        activity: payload.activity || payload.message || `Status updated via ${provider} webhook`,
        providerRawStatus: eventType,
      });

      if (normalizedStatus === 'delivered') {
        shipment.actualDeliveryDate = new Date();
      }

      await shipment.save();

      // Keep OrderModel synchronized
      if (shipment.orderNumber) {
        await OrderModel.updateOne(
          { orderNumber: shipment.orderNumber },
          {
            $set: {
              status: normalizedStatus === 'delivered' ? 'delivered' : 'shipped',
            },
          }
        );
      }
    }

    webhookRecord.processed = true;
    webhookRecord.processedAt = new Date();
    await webhookRecord.save();

    return NextResponse.json({
      success: true,
      message: 'Courier webhook processed successfully.',
      eventId,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 400 }
    );
  }
}
