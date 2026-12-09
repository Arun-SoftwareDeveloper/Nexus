import { NextResponse } from 'next/server';
import { connectToDatabase, OrderModel, ProductModel, SupportTicketModel } from '@nexus/db';

export const dynamic = 'force-dynamic';

export interface AdminNotificationItem {
  id: string;
  type: 'new_order' | 'packed_order' | 'low_stock' | 'customer_support' | 'system';
  title: string;
  message: string;
  href: string;
  timestamp: string;
  unread: boolean;
  priority: 'high' | 'medium' | 'normal';
}

export async function GET() {
  try {
    await connectToDatabase();

    const [recentPendingOrders, lowStockProducts, openTickets] = await Promise.all([
      OrderModel.find({ status: { $in: ['pending', 'confirmed', 'packed'] } })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      ProductModel.find({ 'variants.stock': { $lte: 4, $gt: 0 } })
        .select('title slug variants.stock variants.sku')
        .limit(5)
        .lean(),
      SupportTicketModel.find({ status: 'OPEN' })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const notifications: AdminNotificationItem[] = [];

    for (const tkt of openTickets as any[]) {
      notifications.push({
        id: `tkt_${tkt._id}`,
        type: 'customer_support',
        title: `Customer Inquiry ${tkt.ticketNumber}`,
        message: `${tkt.customerName || 'A client'}: "${tkt.subject}" — Open-Source LLM draft ready.`,
        href: '/customer-service',
        timestamp: tkt.createdAt ? new Date(tkt.createdAt).toISOString() : new Date().toISOString(),
        unread: true,
        priority: 'high',
      });
    }

    for (const order of recentPendingOrders as any[]) {
      const customerName = order.shippingAddress?.fullName || 'A valued customer';
      const totalINR = Math.round((order.grandTotal || 0) / 100);
      const status = (order.status || 'pending').toLowerCase();

      if (status === 'pending' || status === 'confirmed') {
        notifications.push({
          id: `ord_${order._id}`,
          type: 'new_order',
          title: `New Order #${order.orderNumber}`,
          message: `${customerName} placed an order for ₹${totalINR.toLocaleString('en-IN')}. Ready to pack & prepare!`,
          href: `/orders/${order.orderNumber}`,
          timestamp: order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString(),
          unread: true,
          priority: 'high',
        });
      } else if (status === 'packed') {
        notifications.push({
          id: `pack_${order._id}`,
          type: 'packed_order',
          title: `Ready for Pickup: #${order.orderNumber}`,
          message: `${customerName}'s parcel is packed and waiting for courier AWB dispatch.`,
          href: `/orders/${order.orderNumber}`,
          timestamp: order.updatedAt ? new Date(order.updatedAt).toISOString() : new Date().toISOString(),
          unread: true,
          priority: 'medium',
        });
      }
    }

    for (const prod of lowStockProducts as any[]) {
      const lowVar = prod.variants?.find((v: any) => v.stock <= 4);
      if (lowVar) {
        notifications.push({
          id: `stk_${prod._id}`,
          type: 'low_stock',
          title: `Low Stock Alert`,
          message: `${prod.title} (${lowVar.sku || 'SKU'}) has only ${lowVar.stock} unit(s) remaining.`,
          href: '/inventory',
          timestamp: new Date().toISOString(),
          unread: false,
          priority: 'medium',
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        unreadCount: notifications.filter((n) => n.unread).length,
        notifications,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: true,
        data: {
          unreadCount: 0,
          notifications: [],
        },
      },
      { status: 200 }
    );
  }
}
