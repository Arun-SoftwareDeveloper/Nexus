import { AbandonedCartModel, OrderModel, CartModel } from '@nexus/db';
import { AbandonedCartRecord } from '@nexus/types';
import { NotificationService } from './notification.service';

export class AbandonedCartService {
  /**
   * Called whenever a user modifies their cart to register / update active tracking.
   */
  static async trackCartActivity(data: {
    cartId: string;
    userId?: string;
    customerEmail?: string;
    customerPhone?: string;
    itemsCount: number;
    totalValuePaise: number;
  }): Promise<AbandonedCartRecord> {
    const doc = await AbandonedCartModel.findOneAndUpdate(
      { cartId: data.cartId },
      {
        userId: data.userId,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        itemsCount: data.itemsCount,
        totalValuePaise: data.totalValuePaise,
        abandonedAt: new Date().toISOString(),
        isRecovered: false,
      },
      { upsert: true, new: true }
    );

    return {
      id: doc._id.toString(),
      cartId: doc.cartId,
      userId: doc.userId,
      customerEmail: doc.customerEmail,
      customerPhone: doc.customerPhone,
      itemsCount: doc.itemsCount,
      totalValuePaise: doc.totalValuePaise,
      recoveryStage: doc.recoveryStage,
      isRecovered: doc.isRecovered,
      abandonedAt: doc.abandonedAt,
      updatedAt: doc.updatedAt?.toISOString() || new Date().toISOString(),
    };
  }

  /**
   * Terminate pending recovery reminders immediately when an order is completed.
   */
  static async onOrderCompleted(data: {
    orderNumber: string;
    userId?: string;
    cartId?: string;
    totalPaidPaise: number;
  }) {
    const query: Record<string, unknown> = { isRecovered: false };
    if (data.cartId) {
      query.cartId = data.cartId;
    } else if (data.userId) {
      query.userId = data.userId;
    }

    return AbandonedCartModel.updateMany(query, {
      $set: {
        isRecovered: true,
        recoveredAt: new Date().toISOString(),
        recoveredOrderId: data.orderNumber,
      },
    });
  }

  /**
   * Process abandoned carts and trigger the appropriate recovery stage.
   * Stage 1: 5m -> Soft push / in-app
   * Stage 2: 30m -> Re-check purchase
   * Stage 3: 24h -> Personalized email with product styling
   * Stage 4: 48h -> 10% Recovery Coupon (ATELIER10)
   * Stage 5: 72h -> Final recovery reminder & stop
   */
  static async processRecoveryStep(cartId: string, forcedStage?: number) {
    const record = await AbandonedCartModel.findOne({ cartId });
    if (!record || record.isRecovered) {
      return { status: 'skipped', reason: 'Cart does not exist or already recovered' };
    }

    // Safety check: Has an order been placed by this customer since the cart was abandoned?
    if (record.userId) {
      const existingOrder = await OrderModel.findOne({
        customerId: record.userId,
        createdAt: { $gte: new Date(record.abandonedAt) },
      });
      if (existingOrder) {
        record.isRecovered = true;
        record.recoveredAt = new Date().toISOString();
        record.recoveredOrderId = existingOrder.orderNumber;
        await record.save();
        return { status: 'terminated', reason: 'Order already completed by client' };
      }
    }

    const nextStage = forcedStage !== undefined ? forcedStage : record.recoveryStage + 1;
    let messageTitle = 'Your curated pieces are waiting';
    let messageBody = 'Still thinking about it? Your favourite items are waiting in your cart!';
    let couponCode: string | undefined = undefined;

    switch (nextStage) {
      case 1:
        messageTitle = 'Still thinking about it?';
        messageBody = 'Your favourite items are waiting in your bag! Complete checkout for express atelier dispatch.';
        break;
      case 2:
        messageTitle = 'Limited Edition Atelier Availability';
        messageBody = 'Select pieces in your bag have low reserve stock. Reserve your size before the batch is claimed.';
        break;
      case 3:
        messageTitle = 'Tailored for You — Project NEXUS';
        messageBody = 'Hand-finished virgin wool and cashmere tailored for modern elegance. Finish your purchase today.';
        break;
      case 4:
        couponCode = 'ATELIER10';
        messageTitle = 'Complimentary 10% Atelier Invitation';
        messageBody = 'Use exclusive code ATELIER10 at checkout for 10% courtesy savings on your reserved bag.';
        break;
      case 5:
        messageTitle = 'Final Notice: Unreserved Bag Release';
        messageBody = 'This is our final reminder before your bag contents are returned to standard catalog circulation.';
        break;
      default:
        return { status: 'completed', reason: 'Workflow reached final step' };
    }

    // Dispatch omnichannel reminder
    if (record.userId) {
      await NotificationService.dispatch({
        userId: record.userId,
        recipientContact: record.customerEmail,
        title: messageTitle,
        body: messageBody,
        category: 'cart_recovery',
        channels: ['in_app', 'push', 'email'],
        deepLink: '/cart',
        couponCode,
        templateVariables: {
          customer_name: 'Valued Client',
          cart_value: `₹${(record.totalValuePaise / 100).toLocaleString('en-IN')}`,
          coupon_code: couponCode || '',
        },
      });
    }

    record.recoveryStage = nextStage;
    record.lastReminderSentAt = new Date().toISOString();
    await record.save();

    return {
      status: 'dispatched',
      cartId: record.cartId,
      stage: nextStage,
      title: messageTitle,
    };
  }

  /**
   * Retrieve aggregated cart abandonment metrics for the admin console.
   */
  static async getRecoveryMetrics() {
    const totalAbandoned = await AbandonedCartModel.countDocuments();
    const recovered = await AbandonedCartModel.countDocuments({ isRecovered: true });
    const recoveryRate = totalAbandoned > 0 ? ((recovered / totalAbandoned) * 100).toFixed(1) : '0.0';

    const recoveredRevenueAgg = await AbandonedCartModel.aggregate([
      { $match: { isRecovered: true } },
      { $group: { _id: null, total: { $sum: '$totalValuePaise' } } },
    ]);
    const recoveredRevenuePaise = recoveredRevenueAgg[0]?.total || 0;

    const recentAbandoned = await AbandonedCartModel.find()
      .sort({ abandonedAt: -1 })
      .limit(10)
      .lean();

    return {
      totalAbandoned,
      recovered,
      recoveryRate: `${recoveryRate}%`,
      recoveredRevenuePaise,
      recoveredRevenueFormatted: `₹${(recoveredRevenuePaise / 100).toLocaleString('en-IN')}`,
      recentCarts: recentAbandoned.map((c: any) => ({
        id: c._id.toString(),
        cartId: c.cartId,
        customerEmail: c.customerEmail || 'Guest Client',
        itemsCount: c.itemsCount,
        totalFormatted: `₹${(c.totalValuePaise / 100).toLocaleString('en-IN')}`,
        stage: c.recoveryStage,
        isRecovered: c.isRecovered,
        abandonedAt: c.abandonedAt,
      })),
    };
  }
}
