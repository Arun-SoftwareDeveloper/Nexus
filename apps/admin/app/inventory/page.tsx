'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Boxes,
  AlertTriangle,
  CheckCircle2,
  Search,
  Plus,
  Minus,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface InventoryItem {
  id: string;
  sku: string;
  title: string;
  category: string;
  currentStock: number;
  reservedStock: number;
  safetyThreshold: number;
  warehouseLocation: string;
  status: 'HEALTHY' | 'LOW_STOCK' | 'OUT_OF_STOCK';
}

const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv_1',
    sku: 'NX-BLZ-001-40',
    title: 'Italian Wool Structured Blazer (40)',
    category: "Men's Clothing",
    currentStock: 3,
    reservedStock: 1,
    safetyThreshold: 5,
    warehouseLocation: 'Bay 4-B',
    status: 'LOW_STOCK',
  },
  {
    id: 'inv_2',
    sku: 'NX-ACC-004',
    title: 'Handcrafted Full-Grain Leather Briefcase',
    category: 'Accessories',
    currentStock: 2,
    reservedStock: 0,
    safetyThreshold: 5,
    warehouseLocation: 'Bay 1-A',
    status: 'LOW_STOCK',
  },
  {
    id: 'inv_3',
    sku: 'NX-TRS-005',
    title: 'Pleated Cashmere Blend Trousers (32)',
    category: "Men's Clothing",
    currentStock: 0,
    reservedStock: 0,
    safetyThreshold: 5,
    warehouseLocation: 'Bay 2-C',
    status: 'OUT_OF_STOCK',
  },
  {
    id: 'inv_4',
    sku: 'NX-SHT-002-M',
    title: 'Egyptian Cotton Poplin Shirt (M)',
    category: "Men's Clothing",
    currentStock: 45,
    reservedStock: 4,
    safetyThreshold: 10,
    warehouseLocation: 'Bay 3-A',
    status: 'HEALTHY',
  },
  {
    id: 'inv_5',
    sku: 'NX-DRS-003-S',
    title: 'Tailored Silk Blend Slip Dress (S)',
    category: "Women's Clothing",
    currentStock: 18,
    reservedStock: 2,
    safetyThreshold: 5,
    warehouseLocation: 'Bay 5-D',
    status: 'HEALTHY',
  },
];

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'ALERTS' | 'HEALTHY'>('ALL');

  const handleAdjustStock = (sku: string, delta: number) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.sku === sku) {
          const newStock = Math.max(0, it.currentStock + delta);
          const newStatus =
            newStock === 0
              ? 'OUT_OF_STOCK'
              : newStock <= it.safetyThreshold
                ? 'LOW_STOCK'
                : 'HEALTHY';
          return { ...it, currentStock: newStock, status: newStatus };
        }
        return it;
      })
    );
  };

  const filtered = items.filter((it) => {
    const matchesSearch =
      it.title.toLowerCase().includes(search.toLowerCase()) ||
      it.sku.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'ALL'
        ? true
        : filter === 'ALERTS'
          ? it.status !== 'HEALTHY'
          : it.status === 'HEALTHY';
    return matchesSearch && matchesFilter;
  });

  const lowStockCount = items.filter((i) => i.status === 'LOW_STOCK').length;
  const outOfStockCount = items.filter((i) => i.status === 'OUT_OF_STOCK').length;

  return (
    <AdminShell
      title="Inventory & Thresholds"
      subtitle="Safety reserves, warehouse bin allocations, low-stock alerts, and manual reconciliation."
    >
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Healthy Stock</span>
            <span className="text-xs font-bold text-[#2D7A5F] bg-emerald-50 px-2 py-0.5 rounded">Active</span>
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">
            {items.filter((i) => i.status === 'HEALTHY').length} SKUs
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Above safety thresholds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Low Stock Warnings</span>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">Reorder Req</span>
          </div>
          <div className="text-2xl font-bold text-amber-700">{lowStockCount} SKUs</div>
          <p className="text-[11px] text-gray-400 mt-1">&le; 5 units remaining in warehouse</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">Stockouts</span>
            <span className="text-xs font-bold text-[#C0392B] bg-red-50 px-2 py-0.5 rounded">Critical</span>
          </div>
          <div className="text-2xl font-bold text-[#C0392B]">{outOfStockCount} SKUs</div>
          <p className="text-[11px] text-gray-400 mt-1">Immediate procurement replenishment needed</p>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU or product title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'ALL'
                ? 'bg-[#1A1A2E] text-white'
                : 'bg-[#FAFAF8] text-gray-600 hover:text-black border border-[#E8E8E4]'
            }`}
          >
            All Inventory ({items.length})
          </button>
          <button
            onClick={() => setFilter('ALERTS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'ALERTS'
                ? 'bg-[#1A1A2E] text-white'
                : 'bg-[#FAFAF8] text-gray-600 hover:text-black border border-[#E8E8E4]'
            }`}
          >
            Alerts Only ({lowStockCount + outOfStockCount})
          </button>
          <button
            onClick={() => setFilter('HEALTHY')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              filter === 'HEALTHY'
                ? 'bg-[#1A1A2E] text-white'
                : 'bg-[#FAFAF8] text-gray-600 hover:text-black border border-[#E8E8E4]'
            }`}
          >
            Healthy ({items.filter((i) => i.status === 'HEALTHY').length})
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">SKU Code</th>
                <th className="py-3.5 px-4">Item Name</th>
                <th className="py-3.5 px-4">Warehouse Bin</th>
                <th className="py-3.5 px-4">Available Units</th>
                <th className="py-3.5 px-4">Reserved Locks</th>
                <th className="py-3.5 px-4">Safety Cap</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Stock Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {filtered.map((it) => (
                <tr key={it.id} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6 font-mono font-bold text-[#1A1A2E]">{it.sku}</td>
                  <td className="py-4 px-4 font-semibold text-gray-800">{it.title}</td>
                  <td className="py-4 px-4 font-mono text-gray-500">{it.warehouseLocation}</td>
                  <td className="py-4 px-4 font-bold text-sm text-[#1A1A2E]">{it.currentStock}</td>
                  <td className="py-4 px-4 font-mono text-gray-400">{it.reservedStock}</td>
                  <td className="py-4 px-4 font-mono text-gray-500">&le; {it.safetyThreshold}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        it.status === 'HEALTHY'
                          ? 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
                          : it.status === 'LOW_STOCK'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-red-50 text-red-600 border border-red-200'
                      }`}
                    >
                      {it.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-1 border border-[#E8E8E4] rounded-lg p-0.5 bg-[#FAFAF8]">
                      <button
                        onClick={() => handleAdjustStock(it.sku, -1)}
                        className="p-1 hover:bg-gray-200 rounded text-gray-600 transition"
                        title="Deduct 1"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 font-mono font-bold text-xs">{it.currentStock}</span>
                      <button
                        onClick={() => handleAdjustStock(it.sku, 5)}
                        className="p-1 hover:bg-gray-200 rounded text-gray-600 transition"
                        title="Add 5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
