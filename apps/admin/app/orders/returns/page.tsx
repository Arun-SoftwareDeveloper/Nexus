'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  RotateCcw,
  CheckCircle2,
  Truck,
  DollarSign,
  AlertCircle,
  Search,
  Filter,
  ArrowRight,
} from 'lucide-react';

export default function ReturnsManagementPage() {
  const [returns, setReturns] = useState<any[]>([]);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchReturns = () => {
    setLoading(true);
    fetch(`/api/admin/orders/returns?status=${status}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setReturns(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReturns();
  }, [status]);

  const updateReturnStatus = async (returnNumber: string, nextStatus: string) => {
    setProcessingId(returnNumber);
    try {
      const res = await fetch('/api/admin/orders/returns', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnNumber, status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        fetchReturns();
      }
    } catch (err) {
      console.error('Failed to update return:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const pendingCount = returns.filter((r) => r.status === 'requested').length;
  const inTransitCount = returns.filter((r) => ['approved', 'picked_up'].includes(r.status)).length;
  const refundedCount = returns.filter((r) => r.status === 'refunded').length;

  return (
    <AdminShell
      title="Customer Returns & Reverse Logistics Desk"
      subtitle="Reverse logistics tracking, quality inspection gatekeeper, warehouse intake, and automated Razorpay refund dispatch."
    >
      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">Pending Inspection</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-2">{pendingCount}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Awaiting merchant review & return approval</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 block">Reverse Courier In-Transit</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-2">{inTransitCount}</div>
          <span className="text-[11px] text-gray-400 mt-1 block">Assigned reverse AWB pickup via BlueDart</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">Completed & Refunded</span>
          <div className="text-2xl font-bold text-[#2D7A5F] mt-2">{refundedCount}</div>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
            Quality passed & original source refunded
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2">
          {['all', 'requested', 'approved', 'picked_up', 'refunded', 'rejected'].map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl capitalize transition ${
                status === s
                  ? 'bg-[#1A1A2E] text-white shadow'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Returns Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">Return #</th>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Items & Reason</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-6 text-right">Refund Value</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {returns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-400">
                    No return requests matching criteria
                  </td>
                </tr>
              ) : (
                returns.map((ret: any, idx: number) => {
                  const statusClass =
                    ret.status === 'refunded'
                      ? 'bg-emerald-100 text-emerald-800'
                      : ret.status === 'approved'
                      ? 'bg-blue-100 text-blue-800'
                      : ret.status === 'picked_up'
                      ? 'bg-purple-100 text-purple-800'
                      : ret.status === 'rejected'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800';

                  const isBusy = processingId === ret.returnNumber;

                  return (
                    <tr key={idx} className="hover:bg-gray-50/80 transition">
                      <td className="py-4 px-6 font-mono font-bold text-[#1A1A2E]">{ret.returnNumber}</td>
                      <td className="py-4 px-4 font-mono font-semibold text-blue-700">{ret.orderNumber}</td>
                      <td className="py-4 px-6 font-medium text-gray-800">{ret.customerName}</td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {ret.items?.map((it: any, i: number) => (
                            <div key={i} className="text-gray-700">
                              <span className="font-semibold">{it.title}</span> (Qty: {it.quantity})
                              <div className="text-[11px] text-gray-500 italic">"{it.reason}"</div>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${statusClass}`}>
                          {ret.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right font-mono font-bold text-[#1A1A2E]">
                        ₹{((ret.refundAmountPaise || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {ret.status === 'requested' && (
                            <button
                              disabled={isBusy}
                              onClick={() => updateReturnStatus(ret.returnNumber, 'approved')}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold"
                            >
                              Approve
                            </button>
                          )}
                          {ret.status === 'approved' && (
                            <button
                              disabled={isBusy}
                              onClick={() => updateReturnStatus(ret.returnNumber, 'picked_up')}
                              className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[11px] font-bold"
                            >
                              Mark Picked Up
                            </button>
                          )}
                          {ret.status === 'picked_up' && (
                            <button
                              disabled={isBusy}
                              onClick={() => updateReturnStatus(ret.returnNumber, 'refunded')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold"
                            >
                              Authorize Refund
                            </button>
                          )}
                          {ret.status === 'refunded' && (
                            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 justify-end">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Settled</span>
                            </span>
                          )}
                        </div>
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
