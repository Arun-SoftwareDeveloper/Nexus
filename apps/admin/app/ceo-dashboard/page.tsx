'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  ShoppingCart,
  Boxes,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Download,
  Calendar,
  Layers,
  Globe,
  CreditCard,
  Sparkles,
  ArrowUpRight,
  RefreshCw,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

type TimeRange = 'today' | '7d' | '30d' | '90d';

export default function CeoDashboardPage() {
  const [range, setRange] = useState<TimeRange>('30d');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = (selectedRange: TimeRange) => {
    setLoading(true);
    fetch(`/api/admin/ceo?range=${selectedRange}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setData(res.data);
        }
      })
      .catch((err) => console.error('Failed to load CEO telemetry:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMetrics(range);
  }, [range]);

  const metrics = data?.executiveMetrics;
  const timeline = data?.timeline || [];
  const pipeline = data?.orderPipeline || [];
  const topProducts = data?.topProducts;
  const geo = data?.geo || [];
  const payments = data?.payments || [];
  const alerts = data?.alerts?.alerts || [];
  const insights = data?.alerts?.insights || [];

  // Compute maximum revenue for the timeline chart scale
  const maxTimelineRev = timeline.length > 0 ? Math.max(...timeline.map((t: any) => t.revenue), 1000) : 1000;

  return (
    <AdminShell
      title="Executive CEO Strategic Command Dashboard"
      subtitle="Boardroom-level financial intelligence, dynamic revenue trajectory, customer RFM clustering, and automated risk alerts."
      actions={
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Date Range Selector */}
          <div className="bg-white border border-[#E8E8E4] p-1 rounded-xl flex items-center shadow-sm overflow-x-auto">
            {(['today', '7d', '30d', '90d'] as TimeRange[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg transition whitespace-nowrap ${
                  range === r
                    ? 'bg-[#1A1A2E] text-white shadow-sm'
                    : 'text-gray-600 hover:text-[#1A1A2E] hover:bg-gray-100'
                }`}
              >
                {r === 'today' ? 'Today' : r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : '90 Days'}
              </button>
            ))}
          </div>

          <a
            href="/api/admin/reports/export?type=orders"
            download
            className="px-3.5 py-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 text-[#1A1A2E]"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>Export CSV</span>
          </a>

          <button
            onClick={() => fetchMetrics(range)}
            className="p-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 rounded-xl text-gray-600 shadow-sm"
            title="Refresh Real-time Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#E8C547]' : ''}`} />
          </button>
        </div>
      }
    >
      {/* Real-time Executive Alerts & Anomaly Warnings */}
      {alerts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Executive Action Items & Anomaly Alerts</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {alerts.map((alert: any) => (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border shadow-sm flex flex-col justify-between ${
                  alert.type === 'danger'
                    ? 'bg-rose-50/60 border-rose-200'
                    : alert.type === 'warning'
                    ? 'bg-amber-50/60 border-amber-200'
                    : 'bg-emerald-50/60 border-emerald-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider ${
                        alert.type === 'danger'
                          ? 'text-rose-700'
                          : alert.type === 'warning'
                          ? 'text-amber-800'
                          : 'text-emerald-700'
                      }`}
                    >
                      {alert.title}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        alert.type === 'danger'
                          ? 'bg-rose-200 text-rose-800'
                          : alert.type === 'warning'
                          ? 'bg-amber-200 text-amber-900'
                          : 'bg-emerald-200 text-emerald-800'
                      }`}
                    >
                      {alert.type.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-700 mt-2 leading-relaxed">{alert.description}</p>
                </div>

                <Link
                  href={alert.actionUrl}
                  className="mt-3 text-xs font-bold flex items-center gap-1 text-[#1A1A2E] hover:underline"
                >
                  <span>Resolve in Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top 8 Executive KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* 1. Gross Revenue (GMV) */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Gross Merchandise Value</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? metrics.grossRevenue.formatted : '...'}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
            {metrics?.grossRevenue.change.direction === 'up' ? (
              <span className="text-emerald-600 flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                +{metrics.grossRevenue.change.percent}%
              </span>
            ) : metrics?.grossRevenue.change.direction === 'down' ? (
              <span className="text-rose-600 flex items-center gap-0.5">
                <TrendingDown className="w-3.5 h-3.5" />
                -{metrics.grossRevenue.change.percent}%
              </span>
            ) : (
              <span className="text-gray-500">0.0%</span>
            )}
            <span className="text-gray-400 text-[11px]">vs prior period</span>
          </div>
        </div>

        {/* 2. Net Realized Sales */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Net Realized Sales</span>
            <CheckCircle className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#2D7A5F] mt-2">
            {metrics ? metrics.netSales.formatted : '...'}
          </div>
          <div className="mt-2 text-[11px] text-gray-400">
            Deducts GST Output (12%) & Processed Refunds
          </div>
        </div>

        {/* 3. Total Order Volume */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Total Orders Placed</span>
            <ShoppingCart className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? metrics.totalOrders.formatted : '...'}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
            <span className="text-emerald-600 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              +{metrics?.totalOrders.change.percent || 0}%
            </span>
            <span className="text-gray-400 text-[11px]">vs prior period</span>
          </div>
        </div>

        {/* 4. Average Order Value (AOV) */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Average Order Value</span>
            <Layers className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? metrics.averageOrderValue.formatted : '...'}
          </div>
          <div className="mt-2 text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#E8C547]" />
            <span>Lifted by AI Bundles & Add-ons</span>
          </div>
        </div>

        {/* 5. Customer Registry */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Customer Community</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? metrics.customers.total.toLocaleString() : '...'}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="text-emerald-700 font-bold">+{metrics?.customers.new || 0} New</span>
            <span className="text-gray-300">|</span>
            <span className="text-blue-700 font-bold">{metrics?.customers.returning || 0} Returning</span>
          </div>
        </div>

        {/* 6. Return Rate & Refunds */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Return & Refund Ratio</span>
            <RotateCcw className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? `${metrics.refunds.returnRate}%` : '...'}
          </div>
          <div className="mt-2 text-[11px] text-gray-500 flex items-center justify-between">
            <span>Refunded: {metrics?.refunds.formatted || '₹0'}</span>
            <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
              Target &lt; 5%
            </span>
          </div>
        </div>

        {/* 7. Storefront Conversion Rate */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Storefront Conversion</span>
            <TrendingUp className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? metrics.conversionRate.formatted : '...'}
          </div>
          <div className="mt-2 text-[11px] text-gray-400">
            Calculated across ~{metrics?.conversionRate.estimatedSessions || 0} sessions
          </div>
        </div>

        {/* 8. Total Inventory Asset Valuation */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-500 text-[11px] font-bold uppercase tracking-wider">
            <span>Inventory Valuation</span>
            <Boxes className="w-4 h-4 text-blue-700" />
          </div>
          <div className="text-2xl font-extrabold text-[#1A1A2E] mt-2">
            {metrics ? metrics.inventory.formattedValuation : '...'}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            <span className="px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded font-bold text-[10px]">
              {metrics?.inventory.outOfStockCount || 0} Out of Stock
            </span>
            <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">
              {metrics?.inventory.lowStockCount || 0} Low Stock
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive Charts & Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Revenue & Orders Timeline Area Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-4">
            <div>
              <h3 className="font-bold text-sm text-[#1A1A2E] flex items-center gap-2">
                <span>Revenue & Daily Order Velocity</span>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-[10px] font-mono rounded font-normal">
                  Live Aggregation
                </span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Dynamic interval tracking across recognized transactions
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1A1A2E]" />
                <span className="text-gray-600">Gross Sales (₹)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E8C547]" />
                <span className="text-gray-600">Order Volume</span>
              </span>
            </div>
          </div>

          {/* SVG Visual Chart */}
          <div className="h-64 w-full flex items-end gap-2 pt-6 pb-2 px-2 border-b border-gray-100">
            {timeline.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                No orders in selected time window
              </div>
            ) : (
              timeline.map((point: any, idx: number) => {
                const heightPercent = Math.max(Math.round((point.revenue / maxTimelineRev) * 100), 6);
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-12 bg-[#1A1A2E] text-white px-2 py-1 rounded text-[10px] font-mono opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none z-10 shadow-lg">
                      {point.label}: ₹{point.revenue.toLocaleString('en-IN')} ({point.orders} orders)
                    </div>
                    {/* Bar */}
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full bg-[#1A1A2E] hover:bg-[#E8C547] rounded-t-md transition-all duration-300 relative"
                    >
                      {point.orders > 0 && (
                        <div className="w-1.5 h-1.5 bg-[#E8C547] rounded-full mx-auto mt-1" />
                      )}
                    </div>
                    <span className="text-[9px] text-gray-400 font-mono truncate w-full text-center">
                      {idx % (timeline.length > 14 ? 3 : 1) === 0 ? point.label : ''}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Insights Bar */}
          <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Range: {range.toUpperCase()}</span>
            </span>
            <span className="font-mono text-[#1A1A2E] font-bold">
              Total Window Revenue: {metrics?.grossRevenue.formatted}
            </span>
          </div>
        </div>

        {/* Right 1 Col: Fulfillment Pipeline Meter */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="border-b border-[#E8E8E4] pb-4">
            <h3 className="font-bold text-sm text-[#1A1A2E]">Fulfillment Pipeline Distribution</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Real-time status breakdown of active orders</p>
          </div>

          <div className="space-y-3.5">
            {pipeline.map((item: any, idx: number) => {
              const colorClass =
                item.status === 'delivered'
                  ? 'bg-emerald-500'
                  : item.status === 'shipped'
                  ? 'bg-blue-500'
                  : item.status === 'processing'
                  ? 'bg-amber-500'
                  : item.status === 'pending'
                  ? 'bg-purple-500'
                  : item.status === 'returned'
                  ? 'bg-indigo-500'
                  : 'bg-rose-500';

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="capitalize text-gray-700">{item.status.replace(/_/g, ' ')}</span>
                    <span className="font-mono text-[#1A1A2E]">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-gray-100">
            <Link
              href="/orders"
              className="text-xs font-bold text-[#1A1A2E] hover:underline flex items-center justify-between"
            >
              <span>Manage all orders in desk</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Top 10 Selling Products & Top Revenue Products */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Top 10 High-Velocity Selling Products</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Ranked dynamically by units sold and gross recognized revenue
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs font-bold text-[#1A1A2E] hover:underline flex items-center gap-1"
          >
            <span>View Full Catalog</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">Rank</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-6">Product Title</th>
                <th className="py-3 px-4 text-center">Units Sold</th>
                <th className="py-3 px-6 text-right">Gross Revenue (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {(topProducts?.byUnits || []).map((prod: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50/80 transition">
                  <td className="py-3 px-6 font-bold text-gray-500">#{idx + 1}</td>
                  <td className="py-3 px-4 font-mono font-bold text-[#1A1A2E]">{prod.sku}</td>
                  <td className="py-3 px-6 font-semibold text-gray-800 flex items-center gap-3">
                    {prod.image && (
                      <img
                        src={prod.image}
                        alt={prod.title}
                        className="w-8 h-8 rounded object-cover border border-gray-200"
                      />
                    )}
                    <span>{prod.title}</span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-emerald-700 bg-emerald-50/40">
                    {prod.unitsSold}
                  </td>
                  <td className="py-3 px-6 text-right font-mono font-bold text-[#1A1A2E]">
                    ₹{prod.revenueINR.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Regional Demand Heatmap & Payment Gateway Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regional Geography */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="border-b border-[#E8E8E4] pb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-[#1A1A2E] flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>Geographic Domestic Sales Distribution</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Order distribution across Indian regions</p>
            </div>
          </div>

          <div className="space-y-3">
            {geo.map((g: any, idx: number) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-gray-800">{g.region}</span>
                  <span className="font-mono text-[#1A1A2E]">
                    ₹{g.revenue.toLocaleString('en-IN')} ({g.share})
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#1A1A2E] h-full rounded-full transition-all"
                    style={{ width: g.share }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Reconciliation */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="border-b border-[#E8E8E4] pb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-[#1A1A2E] flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Payment Reconciliation & Success Rates</span>
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">UPI, Card, NetBanking & COD gateway performance</p>
            </div>
            <Link
              href="/finance/payments"
              className="text-xs font-bold text-[#1A1A2E] hover:underline flex items-center gap-1"
            >
              <span>Ledger</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {payments.map((p: any, idx: number) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs uppercase tracking-wider text-[#1A1A2E]">
                    {p.method}
                  </div>
                  <div className="text-[11px] text-gray-500">
                    {p.totalCount} transactions ({p.successRate} auth rate)
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-xs text-[#1A1A2E]">
                    ₹{p.volumeINR.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold">
                    {p.capturedCount} Captured
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Strategic AI Business Insights */}
      {insights.length > 0 && (
        <div className="p-6 bg-gradient-to-r from-[#1A1A2E] to-[#2D2D44] text-white rounded-2xl shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E8C547]">
            <Sparkles className="w-4 h-4" />
            <span>Executive Business Intelligence Insights</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            {insights.map((insight: string, idx: number) => (
              <div key={idx} className="p-4 bg-white/10 rounded-xl backdrop-blur-sm text-xs leading-relaxed border border-white/10">
                {insight}
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
