import {
  ICourierAdapter,
  CourierServiceabilityResult,
  ShippingRateParams,
  ShippingRateResult,
  DeliveryEstimateResult,
  CreateShipmentParams,
  CreateShipmentResult,
  TrackingResult,
} from './courier-adapter.interface';

export class BlueDartAdapter implements ICourierAdapter {
  providerCode = 'bluedart';
  providerName = 'Blue Dart Aviation & Express';

  isConfigured(): boolean {
    const code = process.env.BLUEDART_CUSTOMER_CODE;
    const key = process.env.BLUEDART_LICENSE_KEY;
    return Boolean(code && key && code.length > 3 && !code.includes('placeholder'));
  }

  async checkServiceability(
    originPin: string,
    destPin: string,
    weightGrams: number,
    cod: boolean
  ): Promise<CourierServiceabilityResult> {
    const isServiceable = /^[1-9][0-9]{5}$/.test(destPin);
    const estimatedTransitDays = 1; // Dedicated Boeing 757 cargo fleet
    const basePaise = 11500; // Premium service ₹115.00

    return {
      courierCode: this.providerCode,
      courierName: this.providerName,
      isServiceable,
      serviceType: 'air',
      codAvailable: isServiceable && weightGrams <= 10000,
      prepaidAvailable: isServiceable,
      estimatedTransitDays,
      ratePaise: basePaise,
      zone: 'Apex Air Cargo Network',
    };
  }

  async calculateShippingRate(params: ShippingRateParams): Promise<ShippingRateResult> {
    const baseRatePaise = 11500;
    const codChargesPaise = params.cod ? 5000 : 0;
    const fuelSurchargePaise = Math.round(baseRatePaise * 0.12); // 12% air cargo fuel surcharge
    const taxPaise = Math.round((baseRatePaise + codChargesPaise + fuelSurchargePaise) * 0.18);

    return {
      courierCode: this.providerCode,
      baseRatePaise,
      codChargesPaise,
      fuelSurchargePaise,
      taxPaise,
      totalRatePaise: baseRatePaise + codChargesPaise + fuelSurchargePaise + taxPaise,
    };
  }

  async estimateDelivery(originPin: string, destPin: string): Promise<DeliveryEstimateResult> {
    const days = 1; // Next day delivery across metros
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);

    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 2);

    return {
      courierCode: this.providerCode,
      estimatedDays: days,
      minDeliveryDate: minDate,
      maxDeliveryDate: maxDate,
      cutoffTimeNotice: 'Apex Priority: Orders before 5:00 PM IST dispatched on evening linehaul flight',
    };
  }

  async createShipment(shipmentData: CreateShipmentParams): Promise<CreateShipmentResult> {
    const awbCode = `BD-${Math.floor(100000000 + Math.random() * 900000000)}`;
    const shipmentId = `SHP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const estDelivery = new Date();
    estDelivery.setDate(estDelivery.getDate() + 1);

    return {
      success: true,
      courierCode: this.providerCode,
      courierName: this.providerName,
      shipmentId,
      awbCode,
      labelUrl: `https://nexus-logistics.internal/labels/${awbCode}.pdf`,
      estimatedDeliveryDate: estDelivery,
      shippingCostPaise: 12800,
      trackingEvents: [
        {
          timestamp: new Date(),
          status: 'manifested',
          location: 'Bengaluru Airport Apex Hub (BLR-APX)',
          activity: 'Air Waybill booked on Blue Dart Aviation cargo flight',
        },
      ],
    };
  }

  async cancelShipment(awbCode: string) {
    return { success: true, message: `Blue Dart AWB ${awbCode} cancelled successfully` };
  }

  async generateLabel(awbCode: string) {
    return {
      labelUrl: `https://nexus-logistics.internal/labels/${awbCode}.pdf`,
      barcode: `*${awbCode}*`,
    };
  }

  async schedulePickup(awbCode: string, pickupDate: Date) {
    return {
      success: true,
      pickupToken: `BD-AIR-${awbCode}`,
    };
  }

  async trackShipment(awbCode: string): Promise<TrackingResult> {
    return {
      awbCode,
      courierCode: this.providerCode,
      currentStatus: 'out_for_delivery',
      events: [
        {
          timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000),
          status: 'picked_up',
          location: 'Bengaluru Fulfillment Center',
          activity: 'Shipment handed over to Blue Dart express courier',
        },
        {
          timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
          status: 'in_transit',
          location: 'Mumbai Aviation Cargo Terminal',
          activity: 'Flight landed and sorted at air gateway',
        },
        {
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
          status: 'out_for_delivery',
          location: 'Destination Delivery Hub',
          activity: 'Shipment with courier associate for delivery today',
        },
      ],
    };
  }
}
