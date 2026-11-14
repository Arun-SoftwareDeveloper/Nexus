'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Layers,
  ArrowUpRight,
  Download,
  Filter,
} from 'lucide-react';

export default function SalesAnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [range, setRange] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/ceo?range=${range}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  }, [range]);

  const metrics = data?.executiveMetrics;
  const timeline = data?.timeline || [];
  const topRevenueProducts = data?.topProducts?.byRevenue || [];

  return (
    <AdminShell
      title="Sales Velocity & Revenue Analytics"
      subtitle="Granular daily sales trend lines, gross-to-net waterfall reconciliations, and SKU margin contributions."
      actions={
        <div className="flex items-center gap-3">
          <div className="bg-white border border-[#E8E8E4] p-1 rounded-xl flex items-center shadow-sm">
            {['today', '7d', '30d', '90d'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                  range === r
                    ? 'bg-[#1A1A2E] text-white shadow-sm'
                    : 'text-gray-600 hover:text-[#1A1A2E] hover:bg-gray-100'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
          <a
            href="/api/admin/reports/export?type=orders"
            download
            className="px-3.5 py-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 text-[#1A1A2E]"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>Export Sales CSV</span>
          </a>
        </div>
      }
    >
      {/* Gross to Net Waterfall Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Gross Sales Recognized</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-2">
            {metrics?.grossRevenue?.formatted || '...'}
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Pre-tax gross transaction value across all valid checkouts</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Net Realized Revenue</span>
          <div className="text-2xl font-bold text-[#2D7A5F] mt-2">
            {metrics?.netSales?.formatted || '...'}
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Post GST output deduction (12%) and merchant refunds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Average Order Value (AOV)</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-2">
            {metrics?.averageOrderValue?.formatted || '...'}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Average transaction size in selected window</p>
        </div>
      </div>

      {/* Timeline Breakdown Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Chronological Sales Telemetry</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Time-bucketed revenue and order count distribution</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">Interval Period</th>
                <th className="py-3 px-4">Orders Count</th>
                <th className="py-3 px-6 text-right">Recognized Revenue (INR)</th>
                <th className="py-3 px-6 text-right">Avg Order Basket (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {timeline.map((item: any, idx: number) => {
                const avgBasket = item.orders > 0 ? Math.round(item.revenue / item.orders) : 0;
                return (
                  <tr key={idx} className="hover:bg-gray-50/80 transition">
                    <td className="py-3.5 px-6 font-mono font-bold text-[#1A1A2E]">{item.label}</td>
                    <td className="py-3.5 px-4 font-semibold text-gray-700">{item.orders} orders</td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-[#1A1A2E]">
                      ₹{item.revenue.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono text-gray-600">
                      ₹{avgBasket.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Revenue Generating SKUs */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Top Revenue Generating SKUs</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Products contributing the largest gross revenue share</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">SKU Code</th>
                <th className="py-3 px-6">Title</th>
                <th className="py-3 px-4 text-center">Units Sold</th>
                <th className="py-3 px-6 text-right">Gross Recognized Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {topRevenueProducts.map((p: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50/80 transition">
                  <td className="py-3.5 px-6 font-mono font-bold text-[#1A1A2E]">{p.sku}</td>
                  <td className="py-3.5 px-6 font-semibold text-gray-800">{p.title}</td>
                  <td className="py-3.5 px-4 text-center font-bold text-blue-700">{p.unitsSold}</td>
                  <td className="py-3.5 px-6 text-right font-mono font-bold text-[#1A1A2E]">
                    ₹{p.revenueINR.toLocaleString('en-IN')}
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
