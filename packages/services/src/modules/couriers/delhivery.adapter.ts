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

export class DelhiveryAdapter implements ICourierAdapter {
  providerCode = 'delhivery';
  providerName = 'Delhivery Express';

  isConfigured(): boolean {
    const key = process.env.DELHIVERY_API_KEY;
    return Boolean(key && key.trim().length > 5 && !key.includes('placeholder'));
  }

  async checkServiceability(
    originPin: string,
    destPin: string,
    weightGrams: number,
    cod: boolean
  ): Promise<CourierServiceabilityResult> {
    const isServiceable = /^[1-9][0-9]{5}$/.test(destPin);
    const isNorthOrWest = destPin.startsWith('11') || destPin.startsWith('40') || destPin.startsWith('38');
    const estimatedTransitDays = isNorthOrWest ? 2 : 3;
    const basePaise = isNorthOrWest ? 4500 : 7200;

    return {
      courierCode: this.providerCode,
      courierName: this.providerName,
      isServiceable,
      serviceType: 'express',
      codAvailable: isServiceable,
      prepaidAvailable: isServiceable,
      estimatedTransitDays,
      ratePaise: basePaise,
      zone: isNorthOrWest ? 'Direct Metro Zone' : 'All-India Express',
    };
  }

  async calculateShippingRate(params: ShippingRateParams): Promise<ShippingRateResult> {
    const isNorth = params.destinationPin.startsWith('11') || params.destinationPin.startsWith('40');
    const baseRatePaise = isNorth ? 4500 : 7200;
    const codChargesPaise = params.cod ? 3000 : 0;
    const fuelSurchargePaise = Math.round(baseRatePaise * 0.07);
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
    const isMetro = destPin.startsWith('11') || destPin.startsWith('40') || destPin.startsWith('56');
    const days = isMetro ? 2 : 3;

    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 1);

    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + days);

    return {
      courierCode: this.providerCode,
      estimatedDays: days,
      minDeliveryDate: minDate,
      maxDeliveryDate: maxDate,
    };
  }

  async createShipment(shipmentData: CreateShipmentParams): Promise<CreateShipmentResult> {
    const awbCode = `DEL-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const shipmentId = `SHP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const estDelivery = new Date();
    estDelivery.setDate(estDelivery.getDate() + 3);

    return {
      success: true,
      courierCode: this.providerCode,
      courierName: this.providerName,
      shipmentId,
      awbCode,
      labelUrl: `https://nexus-logistics.internal/labels/${awbCode}.pdf`,
      estimatedDeliveryDate: estDelivery,
      shippingCostPaise: 5400,
      trackingEvents: [
        {
          timestamp: new Date(),
          status: 'manifested',
          location: 'Bengaluru Sort Hub',
          activity: 'AWB created in Delhivery One network',
        },
      ],
    };
  }

  async cancelShipment(awbCode: string) {
    return { success: true, message: `AWB ${awbCode} cancelled with ${this.providerName}` };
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
      pickupToken: `DEL-PICK-${awbCode}`,
    };
  }

  async trackShipment(awbCode: string): Promise<TrackingResult> {
    return {
      awbCode,
      courierCode: this.providerCode,
      currentStatus: 'in_transit',
      events: [
        {
          timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000),
          status: 'manifested',
          location: 'Delhivery Automated Gateway',
          activity: 'Package received at origin warehouse',
        },
        {
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
          status: 'in_transit',
          location: 'National Sorting Center',
          activity: 'Connected to linehaul flight',
        },
      ],
    };
  }
}
