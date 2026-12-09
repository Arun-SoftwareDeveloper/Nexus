export interface CourierServiceabilityResult {
  courierCode: string;
  courierName: string;
  isServiceable: boolean;
  serviceType: string;
  codAvailable: boolean;
  prepaidAvailable: boolean;
  estimatedTransitDays: number;
  ratePaise: number;
  zone: string;
}

export interface ShippingRateParams {
  originPin: string;
  destinationPin: string;
  weightGrams: number;
  cod: boolean;
  orderValuePaise: number;
}

export interface ShippingRateResult {
  courierCode: string;
  baseRatePaise: number;
  codChargesPaise: number;
  fuelSurchargePaise: number;
  taxPaise: number;
  totalRatePaise: number;
}

export interface DeliveryEstimateResult {
  courierCode: string;
  estimatedDays: number;
  minDeliveryDate: Date;
  maxDeliveryDate: Date;
  cutoffTimeNotice?: string;
}

export interface CreateShipmentParams {
  orderNumber: string;
  paymentType: 'prepaid' | 'cod';
  codAmountPaise: number;
  weightGrams: number;
  originWarehouseCode: string;
  pickupAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    city: string;
    state: string;
    pinCode: string;
  };
  deliveryAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: Array<{
    title: string;
    sku: string;
    quantity: number;
    pricePaise: number;
  }>;
}

export interface CreateShipmentResult {
  success: boolean;
  courierCode: string;
  courierName: string;
  shipmentId: string;
  awbCode: string;
  labelUrl: string;
  estimatedDeliveryDate: Date;
  shippingCostPaise: number;
  trackingEvents: Array<{
    timestamp: Date;
    status: string;
    location: string;
    activity: string;
  }>;
}

export interface TrackingResult {
  awbCode: string;
  courierCode: string;
  currentStatus: string;
  estimatedDeliveryDate?: Date;
  events: Array<{
    timestamp: Date;
    status: string;
    location: string;
    activity: string;
  }>;
  proofOfDelivery?: {
    receivedBy: string;
    deliveredAt: Date;
    signatureUrl?: string;
  };
}

export interface ICourierAdapter {
  providerCode: string;
  providerName: string;
  isConfigured(): boolean;
  checkServiceability(
    originPin: string,
    destPin: string,
    weightGrams: number,
    cod: boolean
  ): Promise<CourierServiceabilityResult>;
  calculateShippingRate(params: ShippingRateParams): Promise<ShippingRateResult>;
  estimateDelivery(originPin: string, destPin: string): Promise<DeliveryEstimateResult>;
  createShipment(shipmentData: CreateShipmentParams): Promise<CreateShipmentResult>;
  cancelShipment(awbCode: string): Promise<{ success: boolean; message: string }>;
  generateLabel(awbCode: string): Promise<{ labelUrl: string; barcode: string }>;
  schedulePickup(awbCode: string, pickupDate: Date): Promise<{ success: boolean; pickupToken: string }>;
  trackShipment(awbCode: string): Promise<TrackingResult>;
}
