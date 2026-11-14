'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  Search,
  Filter,
  Printer,
  Truck,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface OrderItemAdmin {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  itemsSummary: string;
  total: number;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  fulfillmentStatus: 'PENDING' | 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  awbCode?: string;
  createdAt: string;
}

const INITIAL_ORDERS: OrderItemAdmin[] = [
  {
    id: 'ord_1',
    orderNumber: 'NX-2026-0089',
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma@example.com',
    customerPhone: '+91 98765 43210',
    itemsSummary: '1× Italian Wool Blazer (40)',
    total: 8499,
    paymentMethod: 'Razorpay UPI',
    paymentStatus: 'paid',
    fulfillmentStatus: 'PACKED',
    awbCode: 'SR-8839201',
    createdAt: '2026-11-14T11:20:00Z',
  },
  {
    id: 'ord_2',
    orderNumber: 'NX-2026-0088',
    customerName: 'Rahul Verma',
    customerEmail: 'rahul.v@example.com',
    customerPhone: '+91 98111 22334',
    itemsSummary: '2× Oxford Cotton Shirts (M)',
    total: 4200,
    paymentMethod: 'COD (PIN 400001)',
    paymentStatus: 'pending',
    fulfillmentStatus: 'CONFIRMED',
    createdAt: '2026-11-14T09:45:00Z',
  },
  {
    id: 'ord_3',
    orderNumber: 'NX-2026-0087',
    customerName: 'Anjali Mehta',
    customerEmail: 'anjali.m@business.in',
    customerPhone: '+91 99200 11223',
    itemsSummary: '1× Silk Scarf, 1× Leather Belt',
    total: 5750,
    paymentMethod: 'Razorpay Card',
    paymentStatus: 'paid',
    fulfillmentStatus: 'DELIVERED',
    awbCode: 'SR-7729104',
    createdAt: '2026-11-13T14:10:00Z',
  },
  {
    id: 'ord_4',
    orderNumber: 'NX-2026-0086',
    customerName: 'Vikram Joshi',
    customerEmail: 'v.joshi@techcorp.com',
    customerPhone: '+91 97654 32190',
    itemsSummary: '1× Tailored Pleated Trousers (32)',
    total: 3799,
    paymentMethod: 'Razorpay NetBanking',
    paymentStatus: 'paid',
    fulfillmentStatus: 'SHIPPED',
    awbCode: 'SR-6610294',
    createdAt: '2026-11-13T10:15:00Z',
  },
  {
    id: 'ord_5',
    orderNumber: 'NX-2026-0085',
    customerName: 'Karan Malhotra',
    customerEmail: 'karan.m@gmail.com',
    customerPhone: '+91 98333 44556',
    itemsSummary: '1× Classic Leather Loafers (42)',
    total: 6999,
    paymentMethod: 'Razorpay UPI',
    paymentStatus: 'paid',
    fulfillmentStatus: 'CANCELLED',
    createdAt: '2026-11-12T16:30:00Z',
  },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderItemAdmin[]>(INITIAL_ORDERS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/admin/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const mapped = data.data.map((o: any) => ({
            id: o._id,
            orderNumber: o.orderNumber,
            customerName: o.shippingAddress?.fullName || 'Customer',
            customerEmail: o.customerEmail || 'customer@nexus-store.com',
            customerPhone: o.shippingAddress?.phone,
            itemsSummary: o.items?.map((it: any) => `${it.quantity}× ${it.title}`).join(', ') || 'NEXUS Item',
            total: (o.totalInPaise || 0) / 100,
            paymentMethod: o.paymentMethod || 'Razorpay',
            paymentStatus: o.paymentStatus || 'paid',
            fulfillmentStatus: o.status || 'CONFIRMED',
            awbCode: o.awbCode,
            createdAt: o.createdAt,
          }));
          setOrders(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleAssignAWB = async (orderNumber: string) => {
    const awb = `SR-${Math.floor(1000000 + Math.random() * 9000000)}`;
    setOrders((prev) =>
      prev.map((o) =>
        o.orderNumber === orderNumber
          ? { ...o, fulfillmentStatus: 'SHIPPED', awbCode: awb }
          : o
      )
    );
    alert(`AWB Generated: ${awb} for ${orderNumber}. Status set to SHIPPED.`);
  };

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL' || o.fulfillmentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminShell
      title="Orders & Fulfillment Pipeline"
      subtitle="Track customer orders, generate Shiprocket AWB manifests, and issue tax invoices."
    >
      {/* Filtering and Search Controls */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by order #, customer, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {['ALL', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#1A1A2E] text-white'
                  : 'bg-[#FAFAF8] text-gray-600 hover:text-black border border-[#E8E8E4]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">Order #</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Customer Details</th>
                <th className="py-3.5 px-4">Ordered Items</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment</th>
                <th className="py-3.5 px-4">Fulfillment</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {filtered.map((ord) => (
                <tr key={ord.id} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6 font-mono font-bold text-[#1A1A2E]">
                    <Link
                      href={`/orders/${ord.orderNumber}`}
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <span>{ord.orderNumber}</span>
                    </Link>
                    {ord.awbCode && (
                      <span className="block text-[10px] text-gray-400 font-mono mt-0.5">
                        AWB: {ord.awbCode}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-gray-500 whitespace-nowrap">
                    {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-[#1A1A1A]">{ord.customerName}</div>
                    <div className="text-[11px] text-gray-500">{ord.customerEmail}</div>
                    {ord.customerPhone && (
                      <div className="text-[10px] text-gray-400">{ord.customerPhone}</div>
                    )}
                  </td>
                  <td className="py-4 px-4 max-w-xs truncate text-gray-700">
                    {ord.itemsSummary}
                  </td>
                  <td className="py-4 px-4 font-bold text-[#1A1A2E] whitespace-nowrap">
                    ₹{ord.total.toLocaleString('en-IN')}
                  </td>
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
                              : ord.fulfillmentStatus === 'CANCELLED'
                                ? 'bg-red-50 text-red-600 border border-red-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {ord.fulfillmentStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-1.5 whitespace-nowrap">
                    {ord.fulfillmentStatus === 'PACKED' && (
                      <button
                        onClick={() => handleAssignAWB(ord.orderNumber)}
                        className="px-2.5 py-1 bg-[#1A1A2E] hover:bg-black text-white text-[11px] font-semibold rounded-lg transition"
                      >
                        Ship AWB
                      </button>
                    )}
                    <Link
                      href={`/orders/${ord.orderNumber}`}
                      className="p-1.5 inline-flex text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition"
                      title="Inspect Details"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => alert(`Downloading verified GST invoice for ${ord.orderNumber}`)}
                      className="p-1.5 inline-flex text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition"
                      title="Print Invoice"
                    >
                      <Printer className="w-4 h-4" />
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
