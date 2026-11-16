'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Package,
  Star,
  AlertTriangle,
  RotateCw,
  TrendingUp,
  FileCheck2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { ProductPerformanceItem } from '@nexus/types';
import Link from 'next/link';

export default function ProductIntelligencePage() {
  const [products, setProducts] = useState<ProductPerformanceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PROBLEM_CHILD' | 'STAR' | 'HIGH_RETURNS'>('ALL');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/products/intelligence');
      const data = await res.json();
      if (data.success && data.items) {
        setProducts(data.items);
      }
    } catch (err: any) {
      console.error('Failed to load product performance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleRequestAudit = async (prod: ProductPerformanceItem) => {
    try {
      setStatusMessage(`Initiating quality and sizing audit for ${prod.title}...`);
      const res = await fetch('/api/admin/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestedBy: {
            id: 'admin_demo_01',
            email: 'admin@demo.com',
            name: 'Merchandising Quality Specialist',
            role: 'product_manager',
          },
          requestType: 'bulk_product_update',
          entityReference: {
            entityType: 'Product',
            entityId: prod.id,
            label: `${prod.title} (SKU: ${prod.sku})`,
          },
          currentValue: { returnRate: prod.returnRate, avgRating: prod.avgRating },
          proposedValue: {
            action: 'REVISE_FIT_AND_SIZING_CHART',
            quarantineUntilReviewed: false,
          },
          reason: `High return rate detected (${prod.returnRate}%) with ${prod.returnCount} returns. Audit requested.`,
          assignedApproverRole: 'superadmin',
        }),
      });

      const json = await res.json();
      if (json.success) {
        setStatusMessage(`Audit Request #${json.data.requestId} submitted for SuperAdmin sign-off.`);
      } else {
        setStatusMessage(`Failed: ${json.error}`);
      }
    } catch (err: any) {
      setStatusMessage(`Error submitting audit request: ${err.message}`);
    }
  };

  const filtered = products.filter((p) => {
    if (filter === 'PROBLEM_CHILD') return p.performanceTier === 'PROBLEM_CHILD';
    if (filter === 'STAR') return p.performanceTier === 'STAR';
    if (filter === 'HIGH_RETURNS') return p.returnRate >= 5.0;
    return true;
  });

  const problemCount = products.filter((p) => p.performanceTier === 'PROBLEM_CHILD').length;
  const starCount = products.filter((p) => p.performanceTier === 'STAR').length;
  const highReturnCount = products.filter((p) => p.returnRate >= 5.0).length;

  return (
    <AdminShell
      title="Catalog Quality, Return Rate & Product Performance Desk"
      subtitle="Correlating SKU conversion rates, customer return anomalies (> 5%), and review sentiment with Maker-Checker remediation."
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/approvals"
            className="px-3.5 py-1.5 bg-[#1A1A2E] text-white hover:bg-black rounded-lg text-xs font-bold transition flex items-center gap-1.5"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-[#E8C547]" />
            <span>Open Approvals Inbox</span>
          </Link>
          <button
            onClick={fetchProducts}
            className="px-3 py-1.5 bg-white border border-[#E8E8E4] hover:bg-gray-50 rounded-lg text-xs font-bold transition flex items-center gap-1"
          >
            <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {statusMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-emerald-800 hover:text-black font-bold text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>High Return SKUs (&gt; 5%)</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">{highReturnCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">Eats margin via reverse logistics</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Problem Children</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{problemCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">Low satisfaction and sizing mismatch</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Star Performers</span>
            <Star className="w-4 h-4 text-[#E8C547]" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">{starCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">High conversion, high rating, low return</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Total SKUs Audited</span>
            <Package className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-[#1A1A2E] mt-2">{products.length}</div>
          <p className="text-[11px] text-gray-400 mt-1">Cross-analyzed with ReturnRequest logs</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'ALL', label: 'All Audited Catalog' },
          { id: 'HIGH_RETURNS', label: `High Return Rate (${highReturnCount})` },
          { id: 'PROBLEM_CHILD', label: `Quality Alerts (${problemCount})` },
          { id: 'STAR', label: `Star Performers (${starCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filter === tab.id
                ? 'bg-[#1A1A2E] text-white shadow-sm'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <span className="text-xs font-bold text-[#1A1A2E]">
            Product Performance & Quality Scorecard ({filtered.length} SKUs)
          </span>
          <span className="text-[11px] text-gray-400 font-mono">
            Ground Truth: Review & ReturnRequest Aggregations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Product / SKU</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Units Sold</th>
                <th className="py-3 px-4">Gross Revenue</th>
                <th className="py-3 px-4">Return Rate</th>
                <th className="py-3 px-4">Avg Rating</th>
                <th className="py-3 px-4">Quality Tier</th>
                <th className="py-3 px-4 text-right">Corrective Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 italic">
                    Aggregating return requests and customer review sentiments...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No products matched the filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isHighReturn = item.returnRate >= 5.0;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1A1A2E]">{item.title}</div>
                        <div className="text-[10px] text-gray-400 font-mono">SKU: {item.sku}</div>
                      </td>

                      <td className="py-3 px-4 font-bold text-gray-800">
                        ₹{(item.price / 100).toLocaleString('en-IN')}
                      </td>

                      <td className="py-3 px-4 font-mono">
                        {item.unitsSold} units
                      </td>

                      <td className="py-3 px-4 font-bold text-[#1A1A2E]">
                        ₹{(item.revenue / 100).toLocaleString('en-IN')}
                      </td>

                      <td className="py-3 px-4 font-mono font-bold">
                        <span className={isHighReturn ? 'text-red-600' : 'text-gray-700'}>
                          {item.returnRate}% ({item.returnCount} returns)
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono">
                        <span className="flex items-center gap-1 font-bold text-gray-800">
                          <span>{item.avgRating}</span>
                          <Star className="w-3 h-3 text-[#E8C547] fill-current" />
                          <span className="text-[10px] text-gray-400 font-normal">({item.reviewCount})</span>
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.performanceTier === 'STAR'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : item.performanceTier === 'PROBLEM_CHILD'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : item.performanceTier === 'OPPORTUNITY'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {item.performanceTier}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {isHighReturn && (
                          <button
                            onClick={() => handleRequestAudit(item)}
                            className="px-3 py-1 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-[11px] font-bold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                          >
                            <FileCheck2 className="w-3 h-3" />
                            <span>Audit Sizing</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
