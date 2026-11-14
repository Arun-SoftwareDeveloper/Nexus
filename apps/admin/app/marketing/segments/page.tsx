'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '../../../components/AdminShell';
import {
  Users,
  Plus,
  CheckCircle,
  Filter,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';

export default function CustomerSegmentsPage() {
  const [segments, setSegments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [newSegmentName, setNewSegmentName] = useState('');
  const [newSegmentDesc, setNewSegmentDesc] = useState('');
  const [matchType, setMatchType] = useState<'ALL' | 'ANY'>('ALL');
  const [ruleField, setRuleField] = useState('totalSpend');
  const [ruleOp, setRuleOp] = useState('greater_than');
  const [ruleVal, setRuleVal] = useState('25000');

  useEffect(() => {
    loadSegments();
  }, []);

  const loadSegments = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/marketing/segments');
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        setSegments(data.data);
      } else {
        // Fallback demo segments
        setSegments([
          {
            id: 'seg_1',
            name: 'High-Value VIP Patrons',
            description: 'Clients with lifetime spend exceeding ₹50,000 across multiple orders',
            isDynamic: true,
            matchType: 'ALL',
            memberCount: 42,
            rules: [{ field: 'totalSpend', operator: 'greater_than', value: 50000 }],
            lastCalculatedAt: new Date().toISOString(),
          },
          {
            id: 'seg_2',
            name: 'Active Cart Abandoners',
            description: 'Customers with unrecovered items left in shopping bag over last 24 hours',
            isDynamic: true,
            matchType: 'ALL',
            memberCount: 28,
            rules: [{ field: 'cartAbandoned', operator: 'equals', value: true }],
            lastCalculatedAt: new Date().toISOString(),
          },
          {
            id: 'seg_3',
            name: 'First-Time Purchasers',
            description: 'Clients with exactly 1 completed and verified order',
            isDynamic: true,
            matchType: 'ALL',
            memberCount: 54,
            rules: [{ field: 'ordersCount', operator: 'equals', value: 1 }],
            lastCalculatedAt: new Date().toISOString(),
          },
          {
            id: 'seg_4',
            name: 'Dormant Luxury Clientele',
            description: 'High past spenders who have not placed an order in over 60 days',
            isDynamic: true,
            matchType: 'ALL',
            memberCount: 35,
            rules: [{ field: 'lastOrderDays', operator: 'greater_than', value: 60 }],
            lastCalculatedAt: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSegment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSegmentName) return;

    await fetch('/api/admin/marketing/segments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newSegmentName,
        description: newSegmentDesc,
        matchType,
        rules: [{ field: ruleField, operator: ruleOp, value: ruleVal }],
      }),
    });

    setModalOpen(false);
    setNewSegmentName('');
    setNewSegmentDesc('');
    loadSegments();
  };

  return (
    <AdminShell
      title="Customer Segmentation Engine"
      subtitle="Dynamically calculate customer cohorts based on lifetime spend, ordering frequency, and cart state"
      actions={
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5 text-[#E8C547]" /> Create Custom Segment
        </button>
      }
    >
      <div className="space-y-6">
        {/* Banner */}
        <div className="p-4 bg-white rounded-2xl border border-[#E8E8E4] flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold text-[#1A1A2E]">RFM Dynamic Segment Engine</h3>
              <p className="text-xs text-gray-500">
                Segment cohorts automatically sync with order placements, cart sessions, and loyalty points accrual.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold border border-emerald-200">
            Real-time Aggregation
          </span>
        </div>

        {/* Segments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {segments.map((seg) => (
            <div
              key={seg.id}
              className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px] font-bold uppercase tracking-wider">
                    {seg.matchType} Match Rules
                  </span>
                  <span className="text-lg font-black text-[#1A1A2E]">{seg.memberCount} clients</span>
                </div>
                <h4 className="font-serif text-base font-bold text-[#1A1A2E]">{seg.name}</h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">{seg.description}</p>
              </div>

              <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] text-[11px] space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Cohort Rule:</span>
                <p className="text-[#1A1A2E] font-mono">
                  {seg.rules?.[0]?.field} {seg.rules?.[0]?.operator} {seg.rules?.[0]?.value}
                </p>
              </div>

              <div className="pt-2 flex justify-between items-center text-[10px] text-gray-400">
                <span>Last computed: {new Date(seg.lastCalculatedAt).toLocaleDateString('en-IN')}</span>
                <a
                  href="/marketing/campaigns/new"
                  className="text-xs font-bold text-[#1A1A2E] hover:underline flex items-center gap-1"
                >
                  Target in Campaign &rarr;
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateSegment}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-4 animate-in zoom-in-95"
          >
            <div className="flex justify-between items-start border-b border-[#E8E8E4] pb-3">
              <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Create Customer Cohort</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Segment Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. High-Spenders in Mumbai & Delhi"
                  value={newSegmentName}
                  onChange={(e) => setNewSegmentName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <input
                  type="text"
                  placeholder="Target purpose and audience profile"
                  value={newSegmentDesc}
                  onChange={(e) => setNewSegmentDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Filter Field</label>
                  <select
                    value={ruleField}
                    onChange={(e) => setRuleField(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl bg-white"
                  >
                    <option value="totalSpend">Total Spend (₹)</option>
                    <option value="ordersCount">Orders Count</option>
                    <option value="lastOrderDays">Days Since Last Order</option>
                    <option value="cartAbandoned">Cart Abandoned</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Operator</label>
                  <select
                    value={ruleOp}
                    onChange={(e) => setRuleOp(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl bg-white"
                  >
                    <option value="greater_than">&gt; Greater Than</option>
                    <option value="equals">= Equals</option>
                    <option value="less_than">&lt; Less Than</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Target Threshold Value</label>
                <input
                  type="text"
                  value={ruleVal}
                  onChange={(e) => setRuleVal(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 border border-[#E8E8E4] text-gray-600 rounded-xl font-semibold hover:bg-gray-100 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl font-semibold hover:bg-black transition shadow text-xs"
              >
                Save Segment
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
