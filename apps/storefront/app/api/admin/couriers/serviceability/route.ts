import { NextRequest, NextResponse } from 'next/server';
import { CourierServiceabilityModel } from '@nexus/db';
import { CourierOrchestratorService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const pin = searchParams.get('pin');

    if (!pin || !/^[1-9][0-9]{5}$/.test(pin.trim())) {
      return NextResponse.json(
        { success: false, error: { message: 'A valid 6-digit Indian PIN code is required.' } },
        { status: 400 }
      );
    }

    const cleanPin = pin.trim();
    let record = await CourierServiceabilityModel.findOne({ pincode: cleanPin }).lean();

    if (!record) {
      // Evaluate live against all adapters
      const originPin = '560038'; // Bengaluru
      const adapters = CourierOrchestratorService.getAllAdapters();
      const options = [];

      for (const adapter of adapters) {
        const serv = await adapter.checkServiceability(originPin, cleanPin, 500, false);
        if (serv.isServiceable) {
          options.push({
            courierCode: serv.courierCode,
            courierName: serv.courierName,
            serviceType: serv.serviceType,
            codAvailable: serv.codAvailable,
            prepaidAvailable: serv.prepaidAvailable,
            estimatedDays: serv.estimatedTransitDays,
            baseRatePaise: serv.ratePaise,
            rating: 4.5,
            isPreferred: serv.courierCode === 'shiprocket',
          });
        }
      }

      const inferredState = cleanPin.startsWith('56') ? 'Karnataka' : cleanPin.startsWith('60') ? 'Tamil Nadu' : cleanPin.startsWith('11') ? 'Delhi NCR' : 'National';
      record = await CourierServiceabilityModel.create({
        pincode: cleanPin,
        city: cleanPin.startsWith('56') ? 'Bengaluru' : cleanPin.startsWith('60') ? 'Chennai' : 'Destination City',
        state: inferredState,
        region: inferredState,
        isServiceable: options.length > 0,
        preferredCourierCode: 'shiprocket',
        serviceableCouriers: options,
      });
    }

    return NextResponse.json({
      success: true,
      data: record,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error.message } },
      { status: 500 }
    );
  }
}
