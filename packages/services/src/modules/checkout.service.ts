import { connectToDatabase, CartModel, OrderModel, ProductModel } from '@nexus/db';
import { config } from '@nexus/config';
import { Address, PaymentMethod } from '@nexus/types';
import { EventBus } from './event-bus.service';
import crypto from 'crypto';

export class CheckoutService {
  // 1. PIN Code Serviceability & Shipping calculation
  static checkPinServiceability(pinCode: string, orderValuePaise: number) {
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

  // 2. Place Order & Create Razorpay Order with Inventory Revalidation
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

    // SERVER-SIDE INVENTORY & PRICE REVALIDATION
    for (const item of cart.items) {
      const product: any = await ProductModel.findById(item.productId).lean();
      if (!product || product.status !== 'active') {
        throw new Error(`Product "${item.title}" is no longer available.`);
      }

      const variant = (product as any).variants?.find((v: any) => v.sku === item.sku);
      if (!variant) {
        throw new Error(`Variant "${item.sku}" could not be located in catalog.`);
      }

      if (variant.stock < item.quantity) {
        throw new Error(`Insufficient stock for "${item.title}". Only ${variant.stock} available.`);
      }

      // Revalidate unit price against primary record
      if (variant.price !== item.price) {
        throw new Error(`Price update detected for "${item.title}". Please refresh your bag.`);
      }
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
      items: cart.items.map((i: any) => ({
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

    // Razorpay Order ID Generation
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

    // If COD, dispatch ORDER_PLACED event immediately
    if (data.paymentMethod === 'cod') {
      await EventBus.publish('ORDER_PLACED', {
        orderNumber: order.orderNumber,
        grandTotalPaise: order.grandTotal,
        userId: data.userId,
      });
    }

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

  // 3. Verify Payment with Strict Idempotency & Stock Decrement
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

    // IDEMPOTENCY CHECK: If already processed, return immediately to prevent duplicate stock decrements
    if (order.paymentStatus === 'paid') {
      return {
        success: true,
        orderNumber: order.orderNumber,
        status: order.status,
        message: 'Order was already verified and confirmed.',
      };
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
        await EventBus.publish('PAYMENT_FAILED', {
          orderNumber: order.orderNumber,
          razorpayPaymentId: data.razorpayPaymentId,
        });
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

    // Decrement stock atomically and trigger Low Stock Alerts where applicable
    for (const item of order.items) {
      const updatedProduct = await ProductModel.findOneAndUpdate(
        { _id: item.productId, 'variants.sku': item.sku },
        { $inc: { 'variants.$.stock': -item.quantity, totalSold: item.quantity } },
        { new: true }
      ).lean();

      const variant = (updatedProduct as any)?.variants?.find((v: any) => v.sku === item.sku);
      if (variant && variant.stock <= 4) {
        await EventBus.publish('PRODUCT_LOW_STOCK', {
          sku: item.sku,
          title: item.title,
          currentStock: variant.stock,
        });
      }
    }

    await order.save();

    // Dispatch ORDER_PLACED domain event
    await EventBus.publish('ORDER_PLACED', {
      orderNumber: order.orderNumber,
      grandTotalPaise: order.grandTotal,
      userId: order.userId?.toString(),
    });

    return {
      success: true,
      orderNumber: order.orderNumber,
      status: order.status,
    };
  }
}
