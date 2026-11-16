'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Users,
  Award,
  AlertTriangle,
  TrendingUp,
  Download,
  RotateCw,
  Mail,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { CustomerIntelligenceItem } from '@nexus/types';

export default function CustomerIntelligencePage() {
  const [customers, setCustomers] = useState<CustomerIntelligenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'CHAMPION' | 'AT_RISK' | 'HIGH_CHURN'>('ALL');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/customers/intelligence');
      const data = await res.json();
      if (data.success && data.items) {
        setCustomers(data.items);
      }
    } catch (err: any) {
      console.error('Failed to load customer intelligence:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleExportCsv = () => {
    if (customers.length === 0) return;
    const headers = ['Name', 'Email', 'Orders Count', 'Total Spent (INR)', 'AOV (INR)', 'Last Order Date', 'Days Inactive', 'Churn Risk', 'RFM Segment', 'Predicted LTV (INR)'];
    const rows = customers.map((c) => [
      `"${c.name}"`,
      `"${c.email}"`,
      c.ordersCount,
      (c.totalSpent / 100).toFixed(2),
      (c.avgOrderValue / 100).toFixed(2),
      c.lastOrderDate,
      c.daysSinceLastOrder,
      c.churnRisk,
      c.rfmSegment,
      (c.predictedLtv / 100).toFixed(2),
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `customer_intelligence_clv_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setStatusMessage('Exported Customer CLV Ledger to CSV successfully.');
  };

  const filtered = customers.filter((c) => {
    if (filter === 'CHAMPION') return c.rfmSegment === 'CHAMPION';
    if (filter === 'AT_RISK') return c.rfmSegment === 'AT_RISK';
    if (filter === 'HIGH_CHURN') return c.churnRisk === 'HIGH';
    return true;
  });

  const championsCount = customers.filter((c) => c.rfmSegment === 'CHAMPION').length;
  const atRiskCount = customers.filter((c) => c.rfmSegment === 'AT_RISK' || c.churnRisk === 'HIGH').length;
  const avgPredictedLtvPaise = customers.length > 0
    ? Math.round(customers.reduce((acc, curr) => acc + curr.predictedLtv, 0) / customers.length)
    : 0;

  return (
    <AdminShell
      title="Customer CRM, RFM Segmentation & CLV Hub"
      subtitle="Lifetime value predictions, churn risk scoring, and targeted high-value retention workflows."
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={customers.length === 0}
            className="px-3.5 py-1.5 bg-[#1A1A2E] text-white hover:bg-black rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-[#E8C547]" />
            <span>Export Audience CSV</span>
          </button>
          <button
            onClick={fetchCustomers}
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

      {/* KPI Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>VIP Champions</span>
            <Award className="w-4 h-4 text-[#E8C547]" />
          </div>
          <div className="text-2xl font-black text-[#1A1A2E] mt-2">{championsCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">Highest frequency & lifetime contribution</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>At-Risk Customers</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-black text-red-600 mt-2">{atRiskCount}</div>
          <p className="text-[11px] text-gray-400 mt-1">&gt; 45 days since last transaction</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Predicted Average LTV</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-2">
            ₹{Math.round(avgPredictedLtvPaise / 100).toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-gray-400 mt-1">Projected 12-month value per transactor</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-bold uppercase">
            <span>Monitored Transactors</span>
            <Users className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-[#1A1A2E] mt-2">{customers.length}</div>
          <p className="text-[11px] text-gray-400 mt-1">Profiles indexed from live orders</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
        {[
          { id: 'ALL', label: 'All Transactors' },
          { id: 'CHAMPION', label: `VIP Champions (${championsCount})` },
          { id: 'AT_RISK', label: `At-Risk Segment (${atRiskCount})` },
          { id: 'HIGH_CHURN', label: 'High Churn Horizon' },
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
            Customer RFM Intelligence & CLV Projection ({filtered.length} Profiles)
          </span>
          <span className="text-[11px] text-gray-400 font-mono">
            Ground Truth: MongoDB Order & User Aggregations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
              <tr>
                <th className="py-3 px-4">Client Name & Email</th>
                <th className="py-3 px-4">Orders Placed</th>
                <th className="py-3 px-4">Total Spent</th>
                <th className="py-3 px-4">Average Order</th>
                <th className="py-3 px-4">Days Inactive</th>
                <th className="py-3 px-4">RFM Segment</th>
                <th className="py-3 px-4">Churn Risk</th>
                <th className="py-3 px-4 text-right">Predicted 12m LTV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400 italic">
                    Computing RFM metrics and customer lifetime values...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-gray-400">
                    No customers found matching this segment criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((client) => (
                  <tr key={client.id} className="hover:bg-gray-50/70 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#1A1A2E]">{client.name}</div>
                      <div className="text-[10px] text-gray-400 font-mono">{client.email}</div>
                    </td>

                    <td className="py-3 px-4 font-mono font-bold text-gray-800">
                      {client.ordersCount} order(s)
                    </td>

                    <td className="py-3 px-4 font-bold text-[#1A1A2E]">
                      ₹{(client.totalSpent / 100).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 text-gray-700">
                      ₹{(client.avgOrderValue / 100).toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 font-mono">
                      <span className={client.daysSinceLastOrder > 45 ? 'text-red-600 font-bold' : 'text-gray-600'}>
                        {client.daysSinceLastOrder} days ago
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          client.rfmSegment === 'CHAMPION'
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : client.rfmSegment === 'AT_RISK'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : client.rfmSegment === 'NEW'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {client.rfmSegment}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          client.churnRisk === 'HIGH'
                            ? 'bg-red-100 text-red-800'
                            : client.churnRisk === 'MEDIUM'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {client.churnRisk}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right font-extrabold text-[#1A1A2E]">
                      ₹{(client.predictedLtv / 100).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
