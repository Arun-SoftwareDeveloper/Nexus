'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Boxes,
  AlertTriangle,
  TrendingDown,
  Clock,
  Sparkles,
  ArrowRight,
  RotateCw,
  FileCheck2,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { InventoryIntelligenceItem } from '@nexus/types';
import Link from 'next/link';

export default function AiInventoryControlPage() {
  const [items, setItems] = useState<InventoryIntelligenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'DEAD_STOCK'>('ALL');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/inventory/intelligence');
      const data = await res.json();
      if (data.success && data.items) {
        setItems(data.items);
      }
    } catch (err: any) {
      console.error('Failed to load inventory intelligence:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleRequestReorder = async (item: InventoryIntelligenceItem) => {
    try {
      setStatusMessage(`Submitting reorder request for ${item.title}...`);
      const res = await fetch('/api/admin/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestedBy: {
            id: 'admin_demo_01',
            email: 'admin@demo.com',
            name: 'Inventory Operations Specialist',
            role: 'inventory_manager',
          },
          requestType: 'inventory_adjustment',
          entityReference: {
            entityType: 'Product',
            entityId: item.productId,
            label: `${item.title} (SKU: ${item.sku})`,
          },
          currentValue: { currentStock: item.currentStock },
          proposedValue: {
            quantityDelta: item.recommendedReorderQty,
            newProjectedStock: item.currentStock + item.recommendedReorderQty,
            supplierLeadTimeDays: item.leadTimeDays,
          },
          reason: `AI Supply Chain recommended reorder: Runway is only ${item.daysOfInventoryLeft} days at ${item.dailyVelocity} units/day.`,
          assignedApproverRole: 'superadmin',
        }),
      });

      const json = await res.json();
      if (json.success) {
        setStatusMessage(`Approval Request #${json.data.requestId} created. Awaiting SuperAdmin authorization.`);
      } else {
        setStatusMessage(`Failed: ${json.error}`);
      }
    } catch (err: any) {
      setStatusMessage(`Error submitting reorder: ${err.message}`);
    }
  };

  const filteredItems = items.filter((i) => {
    if (filter === 'CRITICAL') return i.stockoutRisk === 'CRITICAL';
    if (filter === 'HIGH') return i.stockoutRisk === 'HIGH';
    if (filter === 'DEAD_STOCK') return i.deadStock;
    return true;
  });

  const criticalCount = items.filter((i) => i.stockoutRisk === 'CRITICAL').length;
  const highRiskCount = items.filter((i) => i.stockoutRisk === 'HIGH').length;
  const deadStockCount = items.filter((i) => i.deadStock).length;

  return (
    <AdminShell
      title="AI Inventory & Supply Chain Control Desk"
      subtitle="Predictive stockout horizons, daily SKU sales velocity, and automated Maker-Checker replenishment reordering."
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
            onClick={fetchInventory}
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
            <span>Critical Runway (&lt; 3 Days)</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">{criticalCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">Requires emergency supplier purchase order</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>High Stockout Risk (4-7 Days)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-2">{highRiskCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">Within standard 7-day supplier lead time</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Dead Stock SKUs</span>
            <TrendingDown className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-black text-purple-600 mt-2">{deadStockCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">Zero sales in 30 days with locked capital</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Catalog Items Monitored</span>
            <Boxes className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-[#1A1A2E] mt-2">{items.length}</div>
          <p className="text-[11px] text-gray-400 mt-1">Real-time velocity computed per SKU</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'ALL', label: 'All Catalog SKUs' },
          { id: 'CRITICAL', label: `Critical Risk (${criticalCount})` },
          { id: 'HIGH', label: `High Risk (${highRiskCount})` },
          { id: 'DEAD_STOCK', label: `Dead Stock (${deadStockCount})` },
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

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <span className="text-xs font-bold text-[#1A1A2E]">
            Predictive Reorder Matrix ({filteredItems.length} SKUs)
          </span>
          <span className="text-[11px] text-gray-400 font-mono">
            Safety Stock Buffer = 3 Days Sales Velocity
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Product / SKU</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">30d Velocity</th>
                <th className="py-3 px-4">Stock Runway</th>
                <th className="py-3 px-4">Risk Status</th>
                <th className="py-3 px-4">Reorder Point</th>
                <th className="py-3 px-4">AI Rec. Reorder</th>
                <th className="py-3 px-4 text-right">Governance Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 italic">
                    Calculating inventory sales velocity and stockout horizons...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No SKUs matched the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isCritical = item.stockoutRisk === 'CRITICAL';
                  const isHigh = item.stockoutRisk === 'HIGH';

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1A1A2E]">{item.title}</div>
                        <div className="text-[10px] text-gray-400 font-mono">SKU: {item.sku}</div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold">
                        <span className={item.currentStock <= 5 ? 'text-red-600' : 'text-gray-900'}>
                          {item.currentStock} units
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-800">{item.unitsSold30d} sold / 30d</div>
                        <div className="text-[10px] text-gray-400">{item.dailyVelocity} units / day</div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold">
                        {item.daysOfInventoryLeft >= 999 ? (
                          <span className="text-gray-400">N/A</span>
                        ) : (
                          <span
                            className={
                              item.daysOfInventoryLeft <= 3
                                ? 'text-red-600'
                                : item.daysOfInventoryLeft <= 7
                                ? 'text-amber-600'
                                : 'text-emerald-700'
                            }
                          >
                            {item.daysOfInventoryLeft} days
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block ${
                            item.stockoutRisk === 'CRITICAL'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : item.stockoutRisk === 'HIGH'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : item.stockoutRisk === 'OVERSTOCKED'
                              ? 'bg-purple-50 text-purple-700 border border-purple-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {item.stockoutRisk}
                        </span>
                        {item.deadStock && (
                          <span className="ml-1 px-1.5 py-0.5 rounded text-[9px] bg-red-100 text-red-800 font-bold">
                            DEAD
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-gray-600">
                        {item.reorderPoint} units
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-extrabold text-[#1A1A2E] text-xs">
                          +{item.recommendedReorderQty} units
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        {(isCritical || isHigh) && (
                          <button
                            onClick={() => handleRequestReorder(item)}
                            className="px-3 py-1 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-[11px] font-bold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                          >
                            <FileCheck2 className="w-3 h-3" />
                            <span>Request Reorder</span>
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
