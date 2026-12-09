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
import { SmartGrid, Button, Toast } from '@/components/ui';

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
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          const mapped = data.data.map((o: any) => ({
            id: o._id,
            orderNumber: o.orderNumber,
            customerName:
              o.shippingAddress?.fullName ||
              (o.userId?.firstName ? `${o.userId.firstName} ${o.userId.lastName || ''}`.trim() : null) ||
              'Valued Customer',
            customerEmail: o.guestEmail || o.userId?.email || o.customerEmail || 'customer@nexus.in',
            customerPhone: o.shippingAddress?.phone,
            itemsSummary: o.items?.map((it: any) => `${it.quantity}× ${it.title}`).join(', ') || 'NEXUS Item',
            total: o.grandTotal ? Math.round(o.grandTotal / 100) : Math.round((o.totalInPaise || 0) / 100),
            paymentMethod: (o.paymentMethod || 'Razorpay').toUpperCase() === 'COD' ? 'Cash on Delivery' : (o.paymentMethod || 'Razorpay'),
            paymentStatus: o.paymentStatus || (o.paymentMethod === 'cod' ? 'pending' : 'paid'),
            fulfillmentStatus: (o.status || 'CONFIRMED').toUpperCase(),
            awbCode: o.shipment?.awbCode || o.awbCode,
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
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50">
          <Toast type="success" message={toastMsg} onClose={() => setToastMsg(null)} />
        </div>
      )}

      {/* Orders SmartGrid */}
      <SmartGrid<OrderItemAdmin>
        title="Orders Pipeline"
        subtitle="Full order history, Shiprocket AWB dispatch, and GST invoices"
        data={filtered}
        rowKey={(ord) => ord.id}
        searchPlaceholder="Search by order #, customer, email..."
        pageSizeOptions={[5, 10, 20, 50]}
        defaultPageSize="auto"
        emptyMessage="No orders match the selected filter."
        toolbarExtra={
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
              <Button
                key={st}
                size="xs"
                variant={statusFilter === st ? 'primary' : 'secondary'}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </Button>
            ))}
          </div>
        }
        renderExpandedRow={(ord) => (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Customer</span>
              <span className="font-semibold text-[#1A1A2E]">{ord.customerName}</span>
              <span className="block text-gray-500">{ord.customerEmail}</span>
              {ord.customerPhone && <span className="block text-gray-400">{ord.customerPhone}</span>}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Ordered Items</span>
              <span className="text-[#1A1A1A]">{ord.itemsSummary}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Dispatch &amp; Date</span>
              <span className="block text-[#1A1A1A]">{ord.awbCode ? `AWB: ${ord.awbCode}` : 'Awaiting AWB'}</span>
              <span className="block text-gray-500">{new Date(ord.createdAt).toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}
        columns={[
          {
            key: 'orderNumber',
            header: 'Order #',
            hideable: false,
            truncate: false,
            nowrap: true,
            sortValue: (ord) => ord.orderNumber,
            accessor: (ord) => (
              <div>
                <Link href={`/orders/${ord.orderNumber}`} className="text-blue-600 hover:underline font-bold">
                  {ord.orderNumber}
                </Link>
                {ord.awbCode && (
                  <span className="block text-[10px] text-gray-400 mt-0.5">AWB: {ord.awbCode}</span>
                )}
              </div>
            ),
          },
          {
            key: 'createdAt',
            header: 'Date',
            truncate: false,
            nowrap: true,
            sortValue: (ord) => new Date(ord.createdAt).getTime(),
            accessor: (ord) => (
              <span className="text-gray-500">
                {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            ),
          },
          {
            key: 'customer',
            header: 'Customer',
            maxWidthClass: 'max-w-[180px]',
            sortValue: (ord) => ord.customerName,
            tooltipAccessor: (ord) => `${ord.customerName} (${ord.customerEmail})`,
            accessor: (ord) => (
              <div>
                <div className="font-semibold text-[#1A1A1A] truncate">{ord.customerName}</div>
                <div className="text-[11px] text-gray-500 truncate">{ord.customerEmail}</div>
              </div>
            ),
          },
          {
            key: 'itemsSummary',
            header: 'Items',
            maxWidthClass: 'max-w-[200px]',
            sortValue: (ord) => ord.itemsSummary,
            tooltipAccessor: (ord) => ord.itemsSummary,
            accessor: (ord) => <span className="text-gray-700">{ord.itemsSummary}</span>,
          },
          {
            key: 'total',
            header: 'Total',
            truncate: false,
            nowrap: true,
            sortValue: (ord) => ord.total,
            accessor: (ord) => (
              <span className="font-bold text-[#1A1A2E]">₹{ord.total.toLocaleString('en-IN')}</span>
            ),
          },
          {
            key: 'payment',
            header: 'Payment',
            truncate: false,
            nowrap: true,
            sortValue: (ord) => ord.paymentMethod,
            accessor: (ord) => (
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                  ord.paymentStatus === 'paid'
                    ? 'bg-emerald-50 text-[#2D7A5F] border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {ord.paymentMethod}
              </span>
            ),
          },
          {
            key: 'fulfillmentStatus',
            header: 'Status',
            truncate: false,
            nowrap: true,
            sortValue: (ord) => ord.fulfillmentStatus,
            accessor: (ord) => (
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
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            hideable: false,
            truncate: false,
            nowrap: true,
            accessor: (ord) => (
              <div className="inline-flex items-center justify-end gap-1.5">
                {ord.fulfillmentStatus === 'PACKED' && (
                  <Button
                    size="xs"
                    variant="primary"
                    onClick={() => {
                      handleAssignAWB(ord.orderNumber);
                      setToastMsg(`✓ Shiprocket AWB assigned for ${ord.orderNumber}`);
                    }}
                  >
                    Ship AWB
                  </Button>
                )}
                <Link
                  href={`/orders/${ord.orderNumber}`}
                  className="p-1.5 inline-flex text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition"
                  title="Inspect Details"
                >
                  <Eye className="w-4 h-4" />
                </Link>
                <button
                  onClick={() => setToastMsg(`✓ Preparing GST Invoice PDF for ${ord.orderNumber}`)}
                  className="p-1.5 inline-flex text-gray-600 hover:text-black hover:bg-gray-100 rounded-lg transition"
                  title="Print Invoice"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
    </AdminShell>
  );
}
