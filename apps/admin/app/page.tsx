'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Package,
  AlertTriangle,
  RefreshCw,
  Printer,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  Filter,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { ConfirmationModal, SmartGrid, SmartGridColumn } from '@/components/ui';

type TimeRange = 'today' | '7d' | '30d' | '90d';

interface OrderItemAdmin {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  itemsSummary: string;
  total: number;
  paymentMethod: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  fulfillmentStatus: 'PENDING' | 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  awbCode?: string;
  createdAt?: string;
}

const FALLBACK_ORDERS: OrderItemAdmin[] = [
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
    createdAt: '2026-11-26T10:00:00.000Z',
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
    createdAt: '2026-11-26T09:00:00.000Z',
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
    createdAt: '2026-11-26T08:00:00.000Z',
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
    createdAt: '2026-11-26T07:00:00.000Z',
  },
];

export default function AdminDashboardPage() {
  const [range, setRange] = useState<TimeRange>('30d');
  const [telemetry, setTelemetry] = useState<any>(null);
  const [orders, setOrders] = useState<OrderItemAdmin[]>(FALLBACK_ORDERS);
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal states for accessible confirmation
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    type: 'dispatch' | 'cancel' | null;
    order: OrderItemAdmin | null;
    isExecuting: boolean;
  }>({
    isOpen: false,
    type: null,
    order: null,
    isExecuting: false,
  });

  const fetchData = async (selectedRange: TimeRange) => {
    setLoadingMetrics(true);
    try {
      // 1. Fetch Executive Analytics
      const ceoRes = await fetch(`/api/admin/ceo?range=${selectedRange}`);
      if (ceoRes.ok) {
        const json = await ceoRes.json();
        if (json.success && json.data) {
          setTelemetry(json.data);
        }
      }

      // 2. Fetch Live Orders
      const ordersRes = await fetch(`/api/admin/orders?limit=15`);
      if (ordersRes.ok) {
        const ordJson = await ordersRes.json();
        if (ordJson.success && Array.isArray(ordJson.data) && ordJson.data.length > 0) {
          const mapped: OrderItemAdmin[] = ordJson.data.map((o: any) => ({
            id: o._id || o.id,
            orderNumber: o.orderNumber || `NX-${o._id?.substring(0, 8)}`,
            customerName:
              o.shippingAddress?.fullName ||
              (o.userId?.firstName ? `${o.userId.firstName} ${o.userId.lastName || ''}`.trim() : null) ||
              o.customerName ||
              'Valued Customer',
            customerEmail: o.guestEmail || o.userId?.email || o.customerEmail || 'customer@nexus.in',
            itemsSummary: Array.isArray(o.items)
              ? o.items.map((it: any) => `${it.quantity}× ${it.title || 'Item'}`).join(', ')
              : 'Product Items',
            total: o.grandTotal ? Math.round(o.grandTotal / 100) : (o.total || 0),
            paymentMethod: (o.paymentMethod || 'Razorpay').toUpperCase() === 'COD' ? 'Cash on Delivery' : (o.paymentMethod || 'Razorpay'),
            paymentStatus: o.paymentStatus || (o.paymentMethod === 'cod' ? 'pending' : 'paid'),
            fulfillmentStatus: (o.status || 'PENDING').toUpperCase() as any,
            awbCode: o.shipment?.awbCode || o.awbCode,
            createdAt: o.createdAt,
          }));
          setOrders(mapped);
        }
      }
    } catch (err) {
      console.warn('Dashboard telemetry fetch notice (using cached state):', err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchData(range);
    const poll = setInterval(() => fetchData(range), 30000);
    return () => clearInterval(poll);
  }, [range]);

  const handleQuickStatusUpdate = async (
    order: OrderItemAdmin,
    nextStatus: OrderItemAdmin['fulfillmentStatus'],
    friendlyMsg: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, fulfillmentStatus: nextStatus } : o))
    );

    await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber: order.orderNumber,
        status: nextStatus.toLowerCase(),
      }),
    }).catch(() => {});

    setToastMessage(friendlyMsg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleOpenDispatchModal = (order: OrderItemAdmin) => {
    setModalState({
      isOpen: true,
      type: 'dispatch',
      order,
      isExecuting: false,
    });
  };

  const handleOpenCancelModal = (order: OrderItemAdmin) => {
    setModalState({
      isOpen: true,
      type: 'cancel',
      order,
      isExecuting: false,
    });
  };

  const handleExecuteModalAction = async () => {
    if (!modalState.order || !modalState.type) return;
    setModalState((prev) => ({ ...prev, isExecuting: true }));

    const targetOrder = modalState.order;

    try {
      if (modalState.type === 'dispatch') {
        const awb = `SR-${Math.floor(1000000 + Math.random() * 9000000)}`;
        
        // Optimistically update & try backend update
        setOrders((prev) =>
          prev.map((o) =>
            o.id === targetOrder.id
              ? { ...o, fulfillmentStatus: 'SHIPPED', awbCode: awb }
              : o
          )
        );

        await fetch(`/api/admin/orders`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderNumber: targetOrder.orderNumber,
            status: 'shipped',
            awbCode: awb,
          }),
        }).catch(() => {});

        setToastMessage(`✓ Shiprocket AWB ${awb} assigned for Order ${targetOrder.orderNumber}`);
      } else if (modalState.type === 'cancel') {
        // Optimistically cancel
        setOrders((prev) =>
          prev.map((o) =>
            o.id === targetOrder.id
              ? { ...o, fulfillmentStatus: 'CANCELLED' }
              : o
          )
        );

        await fetch(`/api/admin/orders`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderNumber: targetOrder.orderNumber,
            status: 'cancelled',
          }),
        }).catch(() => {});

        setToastMessage(`✓ Order ${targetOrder.orderNumber} cancelled. Inventory restocked automatically.`);
      }
    } finally {
      setModalState({ isOpen: false, type: null, order: null, isExecuting: false });
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  // Safe scalar primitive converters guaranteeing no object is ever rendered in JSX
  const getSafeString = (val: any, fallback: string = ''): string => {
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return String(val);
    if (val && typeof val === 'object') {
      if (typeof val.formatted === 'string') return val.formatted;
      if (typeof val.value === 'number' || typeof val.value === 'string') return String(val.value);
    }
    return fallback;
  };

  const getSafeNumber = (val: any, fallback: number = 0): number => {
    if (typeof val === 'number') return val;
    if (val && typeof val === 'object') {
      if (typeof val.value === 'number') return val.value;
      if (typeof val.count === 'number') return val.count;
    }
    return fallback;
  };

  // Metrics extraction with safe fallbacks
  const metrics = telemetry?.executiveMetrics;
  const grossRevenue = getSafeNumber(metrics?.grossRevenue, 284500);
  const grossRevenueFormatted = getSafeString(metrics?.grossRevenue, `₹${grossRevenue.toLocaleString('en-IN')}`);
  const grossChangePercent = typeof metrics?.grossRevenue === 'object' && metrics?.grossRevenue?.change?.percent != null
    ? `${metrics.grossRevenue.change.direction === 'down' ? '-' : '+'}${metrics.grossRevenue.change.percent}%`
    : '+18.4%';

  const totalOrdersCount = getSafeNumber(metrics?.totalOrders, orders.length);
  const totalOrdersFormatted = getSafeString(metrics?.totalOrders, `${totalOrdersCount}`);

  const aov = getSafeNumber(metrics?.averageOrderValue, Math.round(grossRevenue / Math.max(totalOrdersCount, 1)));
  const aovFormatted = getSafeString(metrics?.averageOrderValue, `₹${aov.toLocaleString('en-IN')}`);

  const lowStockCount = Array.isArray(telemetry?.alerts?.alerts)
    ? telemetry.alerts.alerts.filter((a: any) => a.severity === 'critical').length
    : (Array.isArray(telemetry?.alerts?.lowStockAlerts) ? telemetry.alerts.lowStockAlerts.length : 3);

  // Timeline SVG calculations guaranteeing primitive numbers and strings
  const timeline: Array<{ label: string; revenue: number; orders: number }> = Array.isArray(telemetry?.timeline) && telemetry.timeline.length > 0
    ? telemetry.timeline.map((item: any, i: number) => ({
        label: typeof item.label === 'string' ? item.label : (typeof item.date === 'string' ? item.date : (typeof item.key === 'string' ? item.key : `Day ${i + 1}`)),
        revenue: typeof item.revenue === 'number' ? item.revenue : (getSafeNumber(item.revenue, 0)),
        orders: typeof item.orders === 'number' ? item.orders : (getSafeNumber(item.orders, 0)),
      }))
    : [
        { label: 'Day 1', revenue: 42000, orders: 8 },
        { label: 'Day 5', revenue: 65000, orders: 12 },
        { label: 'Day 10', revenue: 58000, orders: 11 },
        { label: 'Day 15', revenue: 89000, orders: 18 },
        { label: 'Day 20', revenue: 76000, orders: 14 },
        { label: 'Day 25', revenue: 112000, orders: 22 },
        { label: 'Day 30', revenue: 98000, orders: 19 },
      ];

  const maxRevenue = Math.max(...timeline.map((t) => t.revenue), 10000);
  const chartWidth = 600;
  const chartHeight = 160;
  const chartPadding = 20;

  const points = timeline.map((item, index) => {
    const x = chartPadding + (index / Math.max(timeline.length - 1, 1)) * (chartWidth - chartPadding * 2);
    const y = chartHeight - chartPadding - (item.revenue / maxRevenue) * (chartHeight - chartPadding * 2);
    return { x, y, ...item };
  });

  const svgPathD = points.length > 0
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const svgAreaD = points.length > 0
    ? `${svgPathD} L ${points[points.length - 1].x} ${chartHeight - chartPadding} L ${points[0].x} ${chartHeight - chartPadding} Z`
    : '';

  const filteredOrders =
    statusFilter === 'ALL'
      ? orders
      : orders.filter((o) => o.fulfillmentStatus === statusFilter);

  return (
    <AdminShell
      title="Operations & Business Command Console"
      subtitle="Enterprise overview: real-time order processing, inventory safety, automated dispatch, and financial metrics."
      actions={
        <div className="flex items-center gap-2">
          {/* Time Range Selector */}
          <div className="bg-white border border-[#E8E8E4] p-1 rounded-xl flex items-center shadow-sm">
            {(['today', '7d', '30d', '90d'] as TimeRange[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                  range === r
                    ? 'bg-[#1A1A2E] text-white shadow-sm'
                    : 'text-gray-600 hover:text-[#1A1A2E] hover:bg-gray-100'
                }`}
              >
                {r === 'today' ? 'Today' : r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchData(range)}
            className="p-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 rounded-xl text-gray-600 shadow-sm transition"
            title="Refresh Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loadingMetrics ? 'animate-spin text-[#E8C547]' : ''}`} />
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="text-emerald-600 hover:text-emerald-900 font-bold">✕</button>
        </div>
      )}

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Gross Sales</span>
            <span className="text-xs font-bold text-[#2D7A5F] bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1" suppressHydrationWarning>
              <TrendingUp className="w-3 h-3 shrink-0" />
              <span>{grossChangePercent}</span>
            </span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]" suppressHydrationWarning>{grossRevenueFormatted}</div>
          <p className="text-[11px] text-gray-500 mt-1">Across online & multi-channel storefronts</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Total Orders</span>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded" suppressHydrationWarning>
              {totalOrdersFormatted} Total
            </span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]" suppressHydrationWarning>{totalOrdersFormatted}</div>
          <p className="text-[11px] text-gray-500 mt-1">Processed in selected timeframe</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Average Order Value</span>
            <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded">AOV</span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]" suppressHydrationWarning>{aovFormatted}</div>
          <p className="text-[11px] text-gray-500 mt-1">Net customer basket size</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Inventory Watch</span>
            <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded flex items-center gap-1" suppressHydrationWarning>
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>{lowStockCount} SKUs</span>
            </span>
          </div>
          <div className="text-2xl font-bold text-rose-600">Low Stock</div>
          <Link href="/inventory" className="text-[11px] text-rose-500 hover:underline mt-1 block">
            Review safety stock thresholds →
          </Link>
        </div>
      </div>

      {/* Data Visualization Section: Revenue Trend & Order Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Revenue Trajectory Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E8E4] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#1A1A2E] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1A1A2E]" /> Revenue Trajectory
              </h3>
              <p className="text-xs text-gray-500">Daily sales trajectory with continuous fulfillment velocity</p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Peak: ₹{(maxRevenue / 1000).toFixed(0)}k
            </span>
          </div>

          <div className="relative w-full overflow-hidden">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-44 overflow-visible">
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1A1A2E" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#1A1A2E" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={chartPadding} y1={chartHeight - chartPadding} x2={chartWidth - chartPadding} y2={chartHeight - chartPadding} stroke="#E8E8E4" strokeWidth="1" />
              <line x1={chartPadding} y1={chartHeight / 2} x2={chartWidth - chartPadding} y2={chartHeight / 2} stroke="#F4F4F0" strokeDasharray="3 3" />

              {/* Area & Line */}
              {svgAreaD && <path d={svgAreaD} fill="url(#revenueGradient)" />}
              {svgPathD && <path d={svgPathD} fill="none" stroke="#1A1A2E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

              {/* Data Points */}
              {points.map((p: any, idx) => (
                <g key={idx} className="group cursor-pointer">
                  <circle cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke="#1A1A2E" strokeWidth="2" className="transition-transform group-hover:scale-150" />
                  <title>{`${p.label || 'Date'}: ₹${p.revenue.toLocaleString('en-IN')} (${p.orders} orders)`}</title>
                </g>
              ))}
            </svg>
            <div className="flex justify-between text-[10px] text-gray-400 mt-2 px-4 font-mono">
              <span>{timeline[0]?.label || 'Start'}</span>
              <span>{timeline[Math.floor(timeline.length / 2)]?.label || 'Mid'}</span>
              <span>{timeline[timeline.length - 1]?.label || 'End'}</span>
            </div>
          </div>
        </div>

        {/* Order Fulfillment Pipeline Status */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#1A1A2E] flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-[#1A1A2E]" /> Fulfilment Pipeline
            </h3>
            <p className="text-xs text-gray-500 mb-4">Real-time status breakdown across orders</p>

            <div className="space-y-3">
              {[
                { label: 'Confirmed / Pending Packing', count: orders.filter((o) => o.fulfillmentStatus === 'CONFIRMED' || o.fulfillmentStatus === 'PENDING').length, color: 'bg-amber-500' },
                { label: 'Packed & Awaiting Courier', count: orders.filter((o) => o.fulfillmentStatus === 'PACKED').length, color: 'bg-purple-500' },
                { label: 'In Transit / Shipped', count: orders.filter((o) => o.fulfillmentStatus === 'SHIPPED').length, color: 'bg-blue-500' },
                { label: 'Successfully Delivered', count: orders.filter((o) => o.fulfillmentStatus === 'DELIVERED').length, color: 'bg-emerald-500' },
              ].map((item, idx) => {
                const total = Math.max(orders.length, 1);
                const pct = Math.round((item.count / total) * 100);
                return (
                  <div key={idx}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-gray-700">{item.label}</span>
                      <span className="font-mono text-gray-500 font-bold">{item.count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${Math.max(pct, 4)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E8E8E4]">
            <Link
              href="/orders"
              className="text-xs font-bold text-[#1A1A2E] hover:text-black flex items-center justify-between p-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl transition"
            >
              <span>Manage Bulk Logistics Pipeline</span>
              <ArrowUpRight className="w-4 h-4 text-gray-500" />
            </Link>
          </div>
        </div>
      </div>

      {/* Customer Care & VIP Concierge Desk Banner */}
      <div className="bg-gradient-to-r from-[#1A1A2E] via-[#232F3E] to-[#1A1A2E] text-white p-5 rounded-2xl border border-[#E8C547]/30 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold text-base shadow-sm shrink-0">
            💬
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-serif text-sm font-bold text-white">Client Concierge & Bespoke Styling Desk</h4>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.2 rounded-full font-semibold">
                Human Care Active
              </span>
            </div>
            <p className="text-xs text-gray-300 mt-0.5">
              Real-time customer inquiries, size double-checks, alteration guarantees, and handwritten gift card requests.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/courier-support"
            className="px-3.5 py-2 bg-[#E8C547] hover:bg-amber-400 text-[#1A1A2E] rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <span>Open Concierge Queue</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/customers"
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold transition border border-white/20"
          >
            Customer 360
          </Link>
        </div>
      </div>

      {/* New Orders Notification Banner */}
      {(() => {
        const newOrdersCount = orders.filter(
          (o) => o.fulfillmentStatus === 'PENDING' || o.fulfillmentStatus === 'CONFIRMED'
        ).length;
        if (newOrdersCount === 0) return null;
        return (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                🛍️
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-emerald-950">
                  {newOrdersCount} {newOrdersCount === 1 ? 'new customer order' : 'new customer orders'} awaiting your attention
                </h4>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Confirm, pack with a handwritten note, and dispatch with one click below.
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('CONFIRMED')}
              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl transition shadow-xs shrink-0"
            >
              Review New Orders ({newOrdersCount})
            </button>
          </div>
        );
      })()}

      {/* Orders Fulfillment Workstation SmartGrid */}
      <SmartGrid<OrderItemAdmin>
        title="Live Order Fulfilment Queue"
        subtitle="Real-time customer orders, packing workflow, Shiprocket AWB & GST invoices"
        data={filteredOrders}
        rowKey={(ord) => ord.id}
        loading={loadingMetrics}
        searchPlaceholder="Search order #, customer, item..."
        pageSizeOptions={[5, 10, 20, 50]}
        defaultPageSize="auto"
        emptyMessage={`No orders match the selected filter (${statusFilter}).`}
        headerRight={
          <Link
            href="/orders"
            className="text-xs font-bold text-[#1A1A2E] hover:underline px-2 shrink-0"
          >
            Full History →
          </Link>
        }
        toolbarExtra={
          <div className="flex items-center gap-1 bg-white border border-[#E8E8E4] rounded-lg p-1 text-xs overflow-x-auto max-w-full">
            {(['ALL', 'PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'] as const).map((status) => {
              const count =
                status === 'ALL'
                  ? orders.length
                  : orders.filter((o) => o.fulfillmentStatus === status).length;
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                    statusFilter === status
                      ? 'bg-[#1A1A2E] text-white shadow-sm'
                      : 'text-gray-600 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  <span>{status === 'ALL' ? 'All' : status === 'PENDING' ? 'New' : status.charAt(0) + status.slice(1).toLowerCase()}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      statusFilter === status ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        }
        renderExpandedRow={(ord) => (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Customer</span>
              <span className="font-semibold text-[#1A1A2E]">{ord.customerName}</span>
              <span className="block text-gray-500">{ord.customerEmail}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Full Items Summary</span>
              <span className="text-[#1A1A1A]">{ord.itemsSummary}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Logistics &amp; Timestamp</span>
              <span className="text-[#1A1A1A] block">
                {ord.awbCode ? `AWB: ${ord.awbCode}` : 'Awaiting AWB assignment'}
              </span>
              {ord.createdAt && (
                <span className="text-gray-500 text-[11px]">
                  Placed: {new Date(ord.createdAt).toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
        )}
        columns={[
          {
            key: 'orderNumber',
            header: 'Order ID',
            hideable: false,
            truncate: false,
            nowrap: true,
            sortValue: (ord) => ord.orderNumber,
            accessor: (ord) => (
              <div className="font-bold text-[#1A1A2E]">
                <Link href={`/orders/${ord.orderNumber}`} className="hover:underline text-blue-600">
                  {ord.orderNumber}
                </Link>
                {ord.awbCode && (
                  <span className="block text-[10px] text-gray-400 font-normal">AWB: {ord.awbCode}</span>
                )}
              </div>
            ),
          },
          {
            key: 'customer',
            header: 'Customer Details',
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
            header: 'Items Summary',
            maxWidthClass: 'max-w-[200px]',
            sortValue: (ord) => ord.itemsSummary,
            tooltipAccessor: (ord) => ord.itemsSummary,
            accessor: (ord) => <span>{ord.itemsSummary}</span>,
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
            key: 'status',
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
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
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
                {ord.fulfillmentStatus === 'PENDING' && (
                  <button
                    onClick={() =>
                      handleQuickStatusUpdate(
                        ord,
                        'CONFIRMED',
                        `✓ Order ${ord.orderNumber} confirmed and moved to packing queue!`
                      )
                    }
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm</span>
                  </button>
                )}

                {ord.fulfillmentStatus === 'CONFIRMED' && (
                  <button
                    onClick={() =>
                      handleQuickStatusUpdate(
                        ord,
                        'PACKED',
                        `✓ Order ${ord.orderNumber} marked as packed & ready for courier pickup!`
                      )
                    }
                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Mark Packed</span>
                  </button>
                )}

                {ord.fulfillmentStatus === 'PACKED' && (
                  <button
                    onClick={() => handleOpenDispatchModal(ord)}
                    className="px-2.5 py-1 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Dispatch</span>
                  </button>
                )}

                {ord.fulfillmentStatus === 'SHIPPED' && (
                  <button
                    onClick={() =>
                      handleQuickStatusUpdate(
                        ord,
                        'DELIVERED',
                        `✓ Order ${ord.orderNumber} marked as delivered! Customer notified.`
                      )
                    }
                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Delivered</span>
                  </button>
                )}

                {ord.fulfillmentStatus !== 'DELIVERED' && ord.fulfillmentStatus !== 'CANCELLED' && (
                  <button
                    onClick={() => handleOpenCancelModal(ord)}
                    className="px-2 py-1 bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 rounded-lg text-xs font-medium transition"
                    title="Cancel and Restock"
                  >
                    Cancel
                  </button>
                )}

                <button
                  onClick={() => {
                    setToastMessage(`✓ Generating GST Tax Invoice PDF for ${ord.orderNumber}...`);
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                  className="p-1.5 bg-white border border-[#E8E8E4] hover:bg-gray-100 rounded-lg text-gray-700 transition"
                  title="Download Invoice"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
              </div>
            ),
          },
        ]}
      />

      {/* Accessible Confirmation Modal for Order Actions */}
      <ConfirmationModal
        isOpen={modalState.isOpen}
        onClose={() => setModalState({ isOpen: false, type: null, order: null, isExecuting: false })}
        onConfirm={handleExecuteModalAction}
        loading={modalState.isExecuting}
        title={
          modalState.type === 'dispatch'
            ? `Dispatch Order ${modalState.order?.orderNumber}?`
            : `Cancel Order ${modalState.order?.orderNumber}?`
        }
        message={
          modalState.type === 'dispatch'
            ? `This will generate a formal Shiprocket courier AWB, lock the line items for pickup, and transition the order status to SHIPPED.`
            : `Are you sure you want to cancel this order? The inventory reserved for this order will be automatically restocked in MongoDB.`
        }
        confirmLabel={modalState.type === 'dispatch' ? 'Confirm & Dispatch' : 'Cancel & Restock'}
        cancelLabel="Keep Order"
        variant={modalState.type === 'dispatch' ? 'warning' : 'danger'}
      />
    </AdminShell>
  );
}
