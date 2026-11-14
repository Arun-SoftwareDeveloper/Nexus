'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Boxes,
  Package,
  BadgeIndianRupee,
  ArrowUpRight,
  Printer,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface OrderItemAdmin {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  itemsSummary: string;
  total: number;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  fulfillmentStatus: 'PENDING' | 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED';
  awbCode?: string;
}

const INITIAL_ORDERS: OrderItemAdmin[] = [
  {
    id: 'ord_1',
    orderNumber: 'NX-2026-0089',
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma@example.com',
    itemsSummary: '1× Italian Wool Blazer (40)',
    total: 8499,
    paymentMethod: 'Razorpay UPI',
    paymentStatus: 'paid',
    fulfillmentStatus: 'PACKED',
    awbCode: 'SR-8839201',
  },
  {
    id: 'ord_2',
    orderNumber: 'NX-2026-0088',
    customerName: 'Rahul Verma',
    customerEmail: 'rahul.v@example.com',
    itemsSummary: '2× Oxford Cotton Shirts',
    total: 4200,
    paymentMethod: 'COD (PIN 400001)',
    paymentStatus: 'pending',
    fulfillmentStatus: 'CONFIRMED',
  },
  {
    id: 'ord_3',
    orderNumber: 'NX-2026-0087',
    customerName: 'Anjali Mehta',
    customerEmail: 'anjali.m@business.in',
    itemsSummary: '1× Silk Scarf, 1× Leather Belt',
    total: 5750,
    paymentMethod: 'Razorpay Card',
    paymentStatus: 'paid',
    fulfillmentStatus: 'DELIVERED',
    awbCode: 'SR-7729104',
  },
  {
    id: 'ord_4',
    orderNumber: 'NX-2026-0086',
    customerName: 'Vikram Joshi',
    customerEmail: 'v.joshi@techcorp.com',
    itemsSummary: '1× Tailored Pleated Trousers',
    total: 3799,
    paymentMethod: 'Razorpay NetBanking',
    paymentStatus: 'paid',
    fulfillmentStatus: 'SHIPPED',
    awbCode: 'SR-6610294',
  },
];

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<OrderItemAdmin[]>(INITIAL_ORDERS);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleDispatchOrder = (orderNumber: string) => {
    const awb = `SR-${Math.floor(1000000 + Math.random() * 9000000)}`;
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber
          ? { ...o, fulfillmentStatus: 'SHIPPED', awbCode: awb }
          : o
      )
    );
    setToastMessage(`✓ AWB ${awb} generated via Shiprocket for Order ${orderNumber}`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filteredOrders =
    statusFilter === 'ALL'
      ? orders
      : orders.filter((o) => o.fulfillmentStatus === statusFilter);

  return (
    <AdminShell
      title="Operations Command Console"
      subtitle="Real-time multi-channel telemetry, inventory safety, and fulfillment pipelines."
    >
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-emerald-600 hover:text-emerald-900 font-bold">✕</button>
        </div>
      )}

      {/* Telemetry Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Today's Gross Sales</span>
            <span className="text-xs font-bold text-[#2D7A5F] bg-emerald-50 px-2 py-0.5 rounded">+22.4%</span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">₹2,84,500</div>
          <p className="text-[11px] text-gray-400 mt-1">42 orders processed today</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Fulfillment Queue</span>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Action Req</span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">
            {orders.filter((o) => o.fulfillmentStatus === 'PACKED' || o.fulfillmentStatus === 'CONFIRMED').length} Orders
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Awaiting Shiprocket AWB dispatch</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Inventory Alerts</span>
            <span className="text-xs font-bold text-[#C0392B] bg-red-50 px-2 py-0.5 rounded">3 SKUs</span>
          </div>
          <div className="text-2xl font-bold text-[#C0392B]">Low Stock</div>
          <p className="text-[11px] text-gray-400 mt-1">Below safety reserve threshold (5)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Razorpay Settlement</span>
            <span className="text-xs font-bold text-[#2D7A5F] bg-emerald-50 px-2 py-0.5 rounded">Reconciled</span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">₹28,40,900</div>
          <p className="text-[11px] text-gray-400 mt-1">MTD Net Authorized Capture</p>
        </div>
      </div>

      {/* Orders Fulfillment Workstation */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#FAFAF8]">
          <div>
            <h3 className="text-base font-bold text-[#1A1A2E]">Live Order Processing Pipeline</h3>
            <p className="text-xs text-[#6B6B6B] mt-0.5">Automated stock decrement, GST invoice calculation & courier dispatch</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white border border-[#E8E8E4] rounded-lg p-1 text-xs">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${statusFilter === 'ALL' ? 'bg-[#1A1A2E] text-white' : 'text-gray-600 hover:text-black'}`}
              >
                All
              </button>
              <button
                onClick={() => setStatusFilter('CONFIRMED')}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${statusFilter === 'CONFIRMED' ? 'bg-[#1A1A2E] text-white' : 'text-gray-600 hover:text-black'}`}
              >
                Confirmed
              </button>
              <button
                onClick={() => setStatusFilter('PACKED')}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${statusFilter === 'PACKED' ? 'bg-[#1A1A2E] text-white' : 'text-gray-600 hover:text-black'}`}
              >
                Packed
              </button>
              <button
                onClick={() => setStatusFilter('SHIPPED')}
                className={`px-2.5 py-1 rounded-md font-semibold transition ${statusFilter === 'SHIPPED' ? 'bg-[#1A1A2E] text-white' : 'text-gray-600 hover:text-black'}`}
              >
                Shipped
              </button>
            </div>
            <Link
              href="/orders"
              className="text-xs font-semibold text-[#1A1A2E] hover:underline ml-2"
            >
              View Full Pipeline →
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">Order Number</th>
                <th className="py-3.5 px-4">Customer Details</th>
                <th className="py-3.5 px-4">Ordered Line Items</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Fulfillment Status</th>
                <th className="py-3.5 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6 font-mono font-bold text-[#1A1A2E]">
                    <Link href={`/orders/${ord.orderNumber}`} className="hover:underline text-blue-600">
                      {ord.orderNumber}
                    </Link>
                    {ord.awbCode && (
                      <span className="block text-[10px] text-gray-400 font-normal">AWB: {ord.awbCode}</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-[#1A1A1A]">{ord.customerName}</div>
                    <div className="text-[11px] text-gray-500">{ord.customerEmail}</div>
                  </td>
                  <td className="py-4 px-4 max-w-xs">{ord.itemsSummary}</td>
                  <td className="py-4 px-4 font-bold text-[#1A1A2E]">₹{ord.total.toLocaleString('en-IN')}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                        ord.paymentStatus === 'paid'
                          ? 'bg-emerald-50 text-[#2D7A5F] border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {ord.paymentMethod}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        ord.fulfillmentStatus === 'DELIVERED'
                          ? 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
                          : ord.fulfillmentStatus === 'SHIPPED'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : ord.fulfillmentStatus === 'PACKED'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {ord.fulfillmentStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    {ord.fulfillmentStatus === 'PACKED' && (
                      <button
                        onClick={() => handleDispatchOrder(ord.orderNumber)}
                        className="px-3 py-1 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-lg transition shadow-sm"
                      >
                        Assign AWB
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setToastMessage(`✓ Generating official GST Tax Invoice PDF for ${ord.orderNumber}...`);
                        setTimeout(() => setToastMessage(null), 3500);
                      }}
                      className="px-2.5 py-1 bg-white border border-[#E8E8E4] hover:bg-gray-100 rounded-lg text-xs font-medium text-gray-700 transition"
                      title="Download Invoice"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
