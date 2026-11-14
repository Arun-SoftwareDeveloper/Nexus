import { connectToDatabase, CartModel, OrderModel, ProductModel } from '@nexus/db';
import { config } from '@nexus/config';
import { Address, PaymentMethod } from '@nexus/types';
import crypto from 'crypto';

export class CheckoutService {
  // 1. PIN Code Serviceability & Shipping calculation
  static checkPinServiceability(pinCode: string, orderValuePaise: number) {
    // Serviceable PIN logic (Indian standard 6 digits)
    const isServiceable = /^[1-9][0-9]{5}$/.test(pinCode);
    const isWithinState = pinCode.startsWith('56') || pinCode.startsWith('57') || pinCode.startsWith('58'); // Karnataka reference
    
    const shippingFee = orderValuePaise >= config.commerce.freeShippingThresholdPaise
      ? 0
      : isWithinState
        ? config.commerce.withinStateShippingFee
        : config.commerce.otherStateShippingFee;

    // COD eligibility: under ₹5,000 limit
    const isCodEligible = isServiceable && orderValuePaise <= config.commerce.codMaxLimitPaise;

    return {
      pinCode,
      isServiceable,
      isCodEligible,
      shippingFee,
      estimatedDays: isWithinState ? '1-3 Business Days' : '3-5 Business Days',
    };
  }

  // 2. Place Order & Create Razorpay Order
  static async initiateOrder(data: {
    cartId: string;
    shippingAddress: Address;
    billingAddress?: Address;
    paymentMethod: PaymentMethod;
    userId?: string;
    guestEmail?: string;
  }) {
    await connectToDatabase();
    const cart = await CartModel.findById(data.cartId);
    if (!cart || cart.items.length === 0) {
      throw new Error('Your cart is empty.');
    }

    // COD Validation
    if (data.paymentMethod === 'cod') {
      const pinCheck = this.checkPinServiceability(data.shippingAddress.pinCode, cart.total);
      if (!pinCheck.isCodEligible) {
        throw new Error('Cash on Delivery is not available for this PIN code or order amount exceeds ₹5,000.');
      }
    }

    // Generate Order Number: NX-YYYY-XXXXX
    const year = new Date().getFullYear();
    const random = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `NX-${year}-${random}`;

    // Calculate delivery fee
    const shipping = this.checkPinServiceability(data.shippingAddress.pinCode, cart.subtotal);

    const order = await OrderModel.create({
      orderNumber,
      userId: data.userId,
      guestEmail: data.guestEmail,
      status: data.paymentMethod === 'cod' ? 'confirmed' : 'pending',
      items: cart.items.map((i: { productId: string; variantId: string; sku: string; title: string; image: string; attributeCombination: Record<string, string>; quantity: number; price: number; subtotal: number }) => ({
        productId: i.productId,
        variantId: i.variantId,
        sku: i.sku,
        title: i.title,
        image: i.image,
        attributeCombination: i.attributeCombination,
        quantity: i.quantity,
        unitPrice: i.price,
        totalPrice: i.subtotal,
        gstRate: 12,
        gstAmount: Math.round(i.subtotal * 0.12),
      })),
      shippingAddress: data.shippingAddress,
      billingAddress: data.billingAddress || data.shippingAddress,
      couponApplied: cart.appliedCoupon,
      subtotal: cart.subtotal,
      discountAmount: cart.discountAmount || 0,
      shippingCharge: shipping.shippingFee,
      taxTotal: cart.taxAmount,
      grandTotal: cart.total,
      paymentMethod: data.paymentMethod,
      paymentStatus: data.paymentMethod === 'cod' ? 'pending' : 'pending',
      statusHistory: [
        {
          status: data.paymentMethod === 'cod' ? 'confirmed' : 'pending',
          timestamp: new Date(),
          actorType: 'customer',
          reason: 'Order initiated at checkout',
        },
      ],
    });

    // Mock Razorpay Order for Development/Staging if not COD
    let razorpayOrderId: string | undefined;
    if (data.paymentMethod === 'razorpay') {
      razorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
      order.razorpayOrderId = razorpayOrderId;
      await order.save();
    }

    // Clear items in cart upon order placement
    cart.items = [];
    cart.total = 0;
    cart.subtotal = 0;
    await cart.save();

    return {
      orderId: order._id.toString(),
      orderNumber: order.orderNumber,
      grandTotal: order.grandTotal,
      currency: 'INR',
      razorpayOrderId,
      paymentMethod: data.paymentMethod,
      status: order.status,
    };
  }

  // 3. Verify Payment
  static async verifyPayment(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    await connectToDatabase();
    const order = await OrderModel.findOne({ razorpayOrderId: data.razorpayOrderId });
    if (!order) {
      throw new Error('Order not found for this payment reference.');
    }

    // Signature verification logic
    if (config.payments.razorpayKeySecret) {
      const body = data.razorpayOrderId + '|' + data.razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', config.payments.razorpayKeySecret)
        .update(body.toString())
        .digest('hex');

      const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
      const receivedBuffer = Buffer.from(data.razorpaySignature, 'utf8');

      if (
        expectedBuffer.length !== receivedBuffer.length ||
        !crypto.timingSafeEqual(expectedBuffer, receivedBuffer)
      ) {
        order.paymentStatus = 'failed';
        await order.save();
        throw new Error('Invalid payment signature. Transaction rejected.');
      }
    }

    // Mark as paid & confirmed
    order.paymentStatus = 'paid';
    order.status = 'confirmed';
    order.razorpayPaymentId = data.razorpayPaymentId;
    order.statusHistory.push({
      status: 'confirmed',
      timestamp: new Date(),
      actorType: 'system',
      reason: `Razorpay payment verified (ID: ${data.razorpayPaymentId})`,
    });

    // Decrement stock atomically
    for (const item of order.items) {
      await ProductModel.updateOne(
        { _id: item.productId, 'variants.sku': item.sku },
        { $inc: { 'variants.$.stock': -item.quantity, totalSold: item.quantity } }
      );
    }

    await order.save();
    return {
      success: true,
      orderNumber: order.orderNumber,
      status: order.status,
    };
  }
}
