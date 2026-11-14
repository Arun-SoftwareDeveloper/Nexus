'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Printer,
  Truck,
  RotateCcw,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  CreditCard,
  Package,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function AdminOrderDetailPage() {
  const params = useParams();
  const orderNumber = (params?.orderNumber as string) || 'NX-2026-0089';

  const [order, setOrder] = useState<any>({
    orderNumber,
    createdAt: '2026-11-14T11:20:00Z',
    status: 'PACKED',
    paymentStatus: 'paid',
    paymentMethod: 'Razorpay UPI',
    razorpayPaymentId: 'pay_PQR1829037461',
    awbCode: 'SR-8839201',
    courierName: 'Shiprocket / Delhivery Surface',
    customer: {
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phone: '+91 98765 43210',
    },
    shippingAddress: {
      fullName: 'Priya Sharma',
      addressLine1: 'B-402, Sea Green Heights, Worli Sea Face',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400030',
      country: 'India',
    },
    items: [
      {
        id: '1',
        title: 'Italian Wool Structured Blazer',
        size: '40',
        color: 'Charcoal',
        sku: 'NX-BLZ-001-40',
        quantity: 1,
        price: 8499,
        gstRate: 12,
      },
    ],
    pricing: {
      subtotal: 8499,
      shipping: 0,
      discount: 0,
      tax: 910.6,
      total: 8499,
    },
    timeline: [
      { time: '14 Nov, 11:20 AM', title: 'Order Placed & Payment Captured', desc: 'Razorpay UPI pay_PQR1829037461' },
      { time: '14 Nov, 11:25 AM', title: 'Inventory Allocation Confirmed', desc: 'Safety lock cleared, stock decremented' },
      { time: '14 Nov, 12:15 PM', title: 'Packed & Invoiced', desc: 'Warehouse Bay 4B, Invoice #INV-2026-0089' },
    ],
  });

  const handleUpdateStatus = (newStatus: string) => {
    setOrder((prev: any) => ({
      ...prev,
      status: newStatus,
      timeline: [
        ...prev.timeline,
        {
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          title: `Status set to ${newStatus}`,
          desc: 'Manual override by Admin Operator',
        },
      ],
    }));
    alert(`Order ${orderNumber} updated to ${newStatus}`);
  };

  const handleRefund = () => {
    if (confirm(`Authorize full refund of ₹${order.pricing.total} via Razorpay API for ${orderNumber}?`)) {
      alert(`Refund initiated successfully via Razorpay (ref: rfd_${Date.now().toString().slice(-8)})`);
      setOrder((prev: any) => ({ ...prev, paymentStatus: 'refunded', status: 'CANCELLED' }));
    }
  };

  return (
    <AdminShell
      title={`Order ${orderNumber}`}
      subtitle={`Fulfillment and transaction details for customer ${order.customer.name}.`}
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/orders"
            className="px-3.5 py-1.5 bg-[#FAFAF8] border border-[#E8E8E4] hover:border-black rounded-lg text-xs font-semibold text-[#1A1A1A] transition inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Orders List</span>
          </Link>
          <button
            onClick={() => alert(`Printing verified Tax Invoice for ${orderNumber}`)}
            className="px-3.5 py-1.5 bg-white border border-[#E8E8E4] hover:border-black rounded-lg text-xs font-semibold text-[#1A1A1A] transition inline-flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Invoice</span>
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Line Items, Billing & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Header Card */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-wrap justify-between items-center gap-4">
            <div>
              <div className="text-xs text-gray-500 font-mono">Order Number</div>
              <div className="text-lg font-bold text-[#1A1A2E]">{order.orderNumber}</div>
              <div className="text-xs text-gray-400 mt-0.5">
                Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                {order.status}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-[#2D7A5F] border border-emerald-200">
                {order.paymentStatus}
              </span>
            </div>
          </div>

          {/* Ordered Products Table */}
          <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm overflow-hidden">
            <div className="p-4 bg-[#FAFAF8] border-b border-[#E8E8E4] flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
                Line Items ({order.items.length})
              </h3>
            </div>
            <div className="divide-y divide-[#E8E8E4]">
              {order.items.map((item: any) => (
                <div key={item.id} className="p-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-14 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-400 border border-[#E8E8E4]">
                      <Package className="w-5 h-5 text-gray-400" />
                    </div>
                    <div>
                      <div className="font-bold text-[#1A1A2E]">{item.title}</div>
                      <div className="text-[11px] text-gray-500 font-mono">
                        SKU: {item.sku} | Size: {item.size} | Color: {item.color}
                      </div>
                      <div className="text-[10px] text-gray-400">GST Rate: {item.gstRate}% included</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-[#1A1A2E]">
                      ₹{item.price.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-gray-400">Qty: {item.quantity}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing Summary */}
            <div className="p-4 bg-[#FAFAF8] border-t border-[#E8E8E4] text-xs space-y-1.5">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{order.pricing.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping Fee</span>
                <span className="text-emerald-600 font-semibold">FREE (Order &gt; ₹999)</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Included GST (12% approx)</span>
                <span>₹{order.pricing.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#1A1A2E] pt-2 border-t border-[#E8E8E4]">
                <span>Total Amount Paid</span>
                <span>₹{order.pricing.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Fulfillment Pipeline Controls */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
              Fulfillment Operations Control
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleUpdateStatus('CONFIRMED')}
                className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold rounded-lg transition"
              >
                Mark Confirmed
              </button>
              <button
                onClick={() => handleUpdateStatus('PACKED')}
                className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-lg transition border border-purple-200"
              >
                Mark Packed
              </button>
              <button
                onClick={() => handleUpdateStatus('SHIPPED')}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-lg transition border border-blue-200"
              >
                Dispatch (Shipped)
              </button>
              <button
                onClick={() => handleUpdateStatus('DELIVERED')}
                className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#2D7A5F] text-xs font-semibold rounded-lg transition border border-emerald-200"
              >
                Mark Delivered
              </button>
              <button
                onClick={handleRefund}
                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold rounded-lg transition border border-red-200 ml-auto"
              >
                Initiate Full Refund
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Customer Info, Shipping & Timeline */}
        <div className="space-y-6">
          {/* Customer & Address Card */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
              Customer & Delivery Address
            </h3>

            <div>
              <div className="font-bold text-[#1A1A2E] text-sm">{order.customer.name}</div>
              <div className="text-xs text-gray-500">{order.customer.email}</div>
              <div className="text-xs text-gray-500 font-mono">{order.customer.phone}</div>
            </div>

            <div className="border-t border-[#E8E8E4] pt-3 text-xs text-gray-600 space-y-1">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold text-gray-800">{order.shippingAddress.fullName}</div>
                  <div>{order.shippingAddress.addressLine1}</div>
                  <div>
                    {order.shippingAddress.city}, {order.shippingAddress.state} -{' '}
                    <span className="font-mono font-semibold">{order.shippingAddress.postalCode}</span>
                  </div>
                  <div>{order.shippingAddress.country}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment & Logistics Verification */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
              Payment Verification
            </h3>
            <div className="text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-500">Method:</span>
                <span className="font-semibold text-[#1A1A2E]">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Razorpay ID:</span>
                <span className="font-mono text-gray-700">{order.razorpayPaymentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">AWB Code:</span>
                <span className="font-mono font-bold text-blue-600">{order.awbCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Carrier:</span>
                <span className="text-gray-700">{order.courierName}</span>
              </div>
            </div>
          </div>

          {/* Audit Timeline */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
              Audit Trail & Timeline
            </h3>
            <div className="space-y-4 text-xs">
              {order.timeline.map((entry: any, idx: number) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#E8C547] mt-1.5 shrink-0" />
                  <div>
                    <div className="font-bold text-[#1A1A2E]">{entry.title}</div>
                    <div className="text-[11px] text-gray-500">{entry.desc}</div>
                    <div className="text-[10px] text-gray-400 font-mono mt-0.5">{entry.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
