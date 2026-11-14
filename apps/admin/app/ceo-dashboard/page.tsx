'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Globe,
  PieChart,
  BarChart3,
  Award,
  ArrowUpRight,
  Filter,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function CeoDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/ceo')
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setData(res.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell
      title="Executive CEO Command Dashboard"
      subtitle="Comprehensive macro-financial telemetry, RFM customer segmentation, conversion funnel dropoffs, and SKU unit profitability."
    >
      {/* Top Level Financial Margins */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Gross Merchandise Value (GMV)</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-1">₹38,40,900</div>
          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>+24.8% vs last month</span>
          </span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Net Realized Revenue</span>
          <div className="text-2xl font-bold text-[#2D7A5F] mt-1">₹33,79,992</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Post-GST output deduction (12% avg)</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Gross Profit Margin</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-1">55.0%</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Target: &gt; 52.0% (Exceeded)</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Average Order Value (AOV)</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-1">₹7,890</div>
          <span className="text-xs text-emerald-600 font-semibold mt-1 inline-flex items-center gap-1">
            <span>+12.4% with AI Bundles</span>
          </span>
        </div>
      </div>

      {/* Conversion Funnel & RFM Segmentation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Conversion Funnel */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-[#E8E8E4] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[#1A1A2E]">E-Commerce Conversion Funnel</h3>
              <p className="text-[11px] text-gray-400">Step-by-step visitor progression through checkout</p>
            </div>
            <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded">
              3.9% Overall Conv.
            </span>
          </div>

          <div className="space-y-3">
            {[
              { stage: '1. Storefront Visitors', count: 12450, drop: 'Baseline' },
              { stage: '2. Catalog & PDP Views', count: 6820, drop: '45.2% exit' },
              { stage: '3. Add to Bag / Drawer Opens', count: 2140, drop: '68.6% drop' },
              { stage: '4. Initiated Checkout', count: 980, drop: '54.2% drop' },
              { stage: '5. Completed & Verified Orders', count: 486, drop: '50.4% paid' },
            ].map((step, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span>{step.stage}</span>
                  <span className="font-mono text-[#1A1A2E]">{step.count.toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#1A1A2E] h-full rounded-full transition-all"
                    style={{ width: `${(step.count / 12450) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RFM Customer Segmentation */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-[#E8E8E4] pb-3">
            <div>
              <h3 className="font-bold text-sm text-[#1A1A2E]">Customer RFM Segmentation</h3>
              <p className="text-[11px] text-gray-400">Recency, Frequency & Monetary Value clustering</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            {[
              { segment: 'Champions (High LTV & Frequent)', count: '42 Accounts (18.5%)', avg: '₹48,900 avg', color: 'border-l-4 border-l-emerald-500' },
              { segment: 'Loyal Patrons (Regular repeat buyers)', count: '68 Accounts (30.0%)', avg: '₹24,500 avg', color: 'border-l-4 border-l-blue-500' },
              { segment: 'Potential Loyalists (Upside potential)', count: '54 Accounts (23.8%)', avg: '₹14,200 avg', color: 'border-l-4 border-l-amber-500' },
              { segment: 'At Risk (High past spend, silent >60d)', count: '28 Accounts (12.3%)', avg: '₹31,000 avg', color: 'border-l-4 border-l-red-500' },
            ].map((rfm, idx) => (
              <div key={idx} className={`p-3 bg-gray-50 rounded-xl ${rfm.color} flex justify-between items-center`}>
                <div>
                  <div className="font-bold text-[#1A1A2E]">{rfm.segment}</div>
                  <div className="text-[11px] text-gray-500">{rfm.count}</div>
                </div>
                <span className="font-bold font-mono text-[#1A1A2E]">{rfm.avg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Product Profitability Matrix */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">SKU Unit Profitability & Contribution Margin</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Revenue minus Cost of Goods Sold (COGS) and merchant fees</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">SKU Code</th>
                <th className="py-3 px-4">Item Name</th>
                <th className="py-3 px-4">Units Sold</th>
                <th className="py-3 px-4">Gross Revenue</th>
                <th className="py-3 px-4">Total COGS</th>
                <th className="py-3 px-4">Gross Profit</th>
                <th className="py-3 px-6 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {[
                { sku: 'NX-BLZ-001', title: 'Italian Wool Structured Blazer', units: 38, rev: '₹3,22,962', cogs: '₹1,45,332', profit: '₹1,77,630', margin: '55.0%' },
                { sku: 'NX-ACC-004', title: 'Full-Grain Leather Briefcase', units: 24, rev: '₹2,23,176', cogs: '₹98,197', profit: '₹1,24,979', margin: '56.0%' },
                { sku: 'NX-TRT-002', title: 'Ribbed Merino Wool Turtleneck', units: 42, rev: '₹2,09,958', cogs: '₹94,481', profit: '₹1,15,477', margin: '55.0%' },
              ].map((prod, idx) => (
                <tr key={idx} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6 font-mono font-bold text-[#1A1A2E]">{prod.sku}</td>
                  <td className="py-4 px-4 font-semibold text-gray-800">{prod.title}</td>
                  <td className="py-4 px-4 font-bold">{prod.units}</td>
                  <td className="py-4 px-4 font-bold text-[#1A1A2E]">{prod.rev}</td>
                  <td className="py-4 px-4 text-gray-500 font-mono">{prod.cogs}</td>
                  <td className="py-4 px-4 font-bold text-emerald-700">{prod.profit}</td>
                  <td className="py-4 px-6 text-right font-bold text-emerald-700">{prod.margin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
