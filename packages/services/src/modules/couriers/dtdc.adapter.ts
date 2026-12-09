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

export class DtdcAdapter implements ICourierAdapter {
  providerCode = 'dtdc';
  providerName = 'DTDC Express Regional';

  isConfigured(): boolean {
    const key = process.env.DTDC_API_KEY;
    return Boolean(key && key.trim().length > 3 && !key.includes('placeholder'));
  }

  async checkServiceability(
    originPin: string,
    destPin: string,
    weightGrams: number,
    cod: boolean
  ): Promise<CourierServiceabilityResult> {
    const isServiceable = /^[1-9][0-9]{5}$/.test(destPin);
    const estimatedTransitDays = 3;
    const basePaise = 3900; // Highly cost competitive ₹39.00

    return {
      courierCode: this.providerCode,
      courierName: this.providerName,
      isServiceable,
      serviceType: 'surface',
      codAvailable: isServiceable,
      prepaidAvailable: isServiceable,
      estimatedTransitDays,
      ratePaise: basePaise,
      zone: 'DTDC Pan-India Surface',
    };
  }

  async calculateShippingRate(params: ShippingRateParams): Promise<ShippingRateResult> {
    const baseRatePaise = 3900;
    const codChargesPaise = params.cod ? 2500 : 0;
    const fuelSurchargePaise = Math.round(baseRatePaise * 0.06);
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
    const days = 3;
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2);

    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 4);

    return {
      courierCode: this.providerCode,
      estimatedDays: days,
      minDeliveryDate: minDate,
      maxDeliveryDate: maxDate,
    };
  }

  async createShipment(shipmentData: CreateShipmentParams): Promise<CreateShipmentResult> {
    const awbCode = `DTDC-${Math.floor(10000000 + Math.random() * 90000000)}`;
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
      shippingCostPaise: 4600,
      trackingEvents: [
        {
          timestamp: new Date(),
          status: 'manifested',
          location: 'DTDC Central Hub',
          activity: 'Consignment booked through DTDC franchise network',
        },
      ],
    };
  }

  async cancelShipment(awbCode: string) {
    return { success: true, message: `DTDC consignment ${awbCode} cancelled` };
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
      pickupToken: `DTDC-PK-${awbCode}`,
    };
  }

  async trackShipment(awbCode: string): Promise<TrackingResult> {
    return {
      awbCode,
      courierCode: this.providerCode,
      currentStatus: 'in_transit',
      events: [
        {
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
          status: 'picked_up',
          location: 'Origin Branch',
          activity: 'Picked up from warehouse',
        },
      ],
    };
  }
}
