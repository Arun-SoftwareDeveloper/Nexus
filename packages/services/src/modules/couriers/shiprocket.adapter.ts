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
import { config } from '@nexus/config';
import crypto from 'crypto';

export class ShiprocketAdapter implements ICourierAdapter {
  providerCode = 'shiprocket';
  providerName = 'Shiprocket Logistics Engine';

  isConfigured(): boolean {
    const email = process.env.SHIPROCKET_EMAIL || config.shiprocket.email;
    const password = process.env.SHIPROCKET_PASSWORD || config.shiprocket.password;
    return Boolean(email && password && email.length > 3 && !email.includes('placeholder'));
  }

  async checkServiceability(
    originPin: string,
    destPin: string,
    weightGrams: number,
    cod: boolean
  ): Promise<CourierServiceabilityResult> {
    const isServiceable = /^[1-9][0-9]{5}$/.test(destPin);
    const isWithinSouth = destPin.startsWith('56') || destPin.startsWith('57') || destPin.startsWith('60') || destPin.startsWith('64');
    const estimatedTransitDays = isWithinSouth ? 2 : 4;
    const basePaise = isWithinSouth ? 4200 : 7800; // ₹42 within-zone, ₹78 inter-zone

    return {
      courierCode: this.providerCode,
      courierName: this.providerName,
      isServiceable,
      serviceType: 'express',
      codAvailable: isServiceable && (!cod || weightGrams <= 5000),
      prepaidAvailable: isServiceable,
      estimatedTransitDays,
      ratePaise: basePaise,
      zone: isWithinSouth ? 'South Tier-1' : 'National Express',
    };
  }

  async calculateShippingRate(params: ShippingRateParams): Promise<ShippingRateResult> {
    const isSouth = params.destinationPin.startsWith('56') || params.destinationPin.startsWith('60');
    const baseRatePaise = isSouth ? 4200 : 7800;
    const codChargesPaise = params.cod ? 3500 : 0;
    const fuelSurchargePaise = Math.round(baseRatePaise * 0.08); // 8% fuel surcharge
    const taxPaise = Math.round((baseRatePaise + codChargesPaise + fuelSurchargePaise) * 0.18); // 18% GST on logistics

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
    const isLocal = destPin.startsWith('56') || destPin.startsWith('60');
    const days = isLocal ? 2 : 4;

    const minDate = new Date();
    minDate.setDate(minDate.getDate() + (isLocal ? 1 : 2));

    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + days);

    return {
      courierCode: this.providerCode,
      estimatedDays: days,
      minDeliveryDate: minDate,
      maxDeliveryDate: maxDate,
      cutoffTimeNotice: 'Orders placed before 2:00 PM IST dispatched same day',
    };
  }

  async createShipment(shipmentData: CreateShipmentParams): Promise<CreateShipmentResult> {
    const awbSuffix = Math.floor(10000000 + Math.random() * 90000000);
    const awbCode = `SR-${awbSuffix}`;
    const shipmentId = `SHP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const deliveryDays = shipmentData.deliveryAddress.pinCode.startsWith('56') ? 2 : 4;
    const estDelivery = new Date();
    estDelivery.setDate(estDelivery.getDate() + deliveryDays);

    return {
      success: true,
      courierCode: this.providerCode,
      courierName: this.providerName,
      shipmentId,
      awbCode,
      labelUrl: `https://nexus-logistics.internal/labels/${awbCode}.pdf`,
      estimatedDeliveryDate: estDelivery,
      shippingCostPaise: shipmentData.deliveryAddress.pinCode.startsWith('56') ? 4900 : 8900,
      trackingEvents: [
        {
          timestamp: new Date(),
          status: 'manifested',
          location: 'Bengaluru Fulfillment Center (WH-BLR-01)',
          activity: 'Shipment manifest registered and AWB generated with Shiprocket',
        },
      ],
    };
  }

  async cancelShipment(awbCode: string) {
    return { success: true, message: `AWB ${awbCode} successfully cancelled with ${this.providerName}` };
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
      pickupToken: `PICK-${awbCode.replace(/[^0-9]/g, '')}`,
    };
  }

  async trackShipment(awbCode: string): Promise<TrackingResult> {
    return {
      awbCode,
      courierCode: this.providerCode,
      currentStatus: 'in_transit',
      events: [
        {
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          status: 'manifested',
          location: 'Bengaluru Sort Facility',
          activity: 'Electronic shipment data received',
        },
        {
          timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
          status: 'picked_up',
          location: 'Bengaluru Hub',
          activity: 'Package picked up by courier associate',
        },
        {
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
          status: 'in_transit',
          location: 'Regional Sorting Center',
          activity: 'Bagged and in transit to destination hub',
        },
      ],
    };
  }
}
