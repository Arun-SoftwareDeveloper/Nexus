'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  CreditCard,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Search,
  Filter,
  Download,
  DollarSign,
  ArrowUpRight,
} from 'lucide-react';

export default function PaymentsReconciliationPage() {
  const [data, setData] = useState<any>(null);
  const [method, setMethod] = useState('all');
  const [status, setStatus] = useState('all');
  const [activeTab, setActiveTab] = useState<'transactions' | 'refunds'>('transactions');
  const [loading, setLoading] = useState(true);

  const fetchPayments = () => {
    setLoading(true);
    fetch(`/api/admin/finance/payments?method=${method}&status=${status}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchPayments();
  }, [method, status]);

  const summary = data?.summary;
  const transactions = data?.transactions || [];
  const refunds = data?.refunds || [];

  return (
    <AdminShell
      title="Payments Reconciliation & Gateway Settlement"
      subtitle="Multi-channel gateway authorization tracking, Razorpay settlements, COD handling, and chargeback/refund ledgers."
      actions={
        <div className="flex items-center gap-3">
          <a
            href="/api/admin/reports/export?type=orders"
            download
            className="px-3.5 py-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 text-[#1A1A2E]"
          >
            <Download className="w-4 h-4 text-gray-500" />
            <span>Export Financial Ledger</span>
          </a>
        </div>
      }
    >
      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Total Transaction Volume</span>
          <div className="text-2xl font-bold text-[#1A1A2E] mt-2">
            ₹{summary ? summary.totalVolumeINR.toLocaleString('en-IN') : '...'}
          </div>
          <span className="text-[11px] text-gray-400 mt-1 block">
            {summary?.totalTransactions || 0} Total Logged Attempts
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Captured & Settled</span>
          <div className="text-2xl font-bold text-emerald-700 mt-2">
            {summary ? summary.capturedCount : '...'}
          </div>
          <span className="text-[11px] text-emerald-600 font-semibold mt-1 block">
            Successfully authorized & captured
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Processed Refunds</span>
          <div className="text-2xl font-bold text-amber-700 mt-2">
            {summary ? summary.refundedCount : '...'}
          </div>
          <span className="text-[11px] text-amber-600 font-semibold mt-1 block">
            Returned or pre-dispatch cancellations
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Failed / Denied</span>
          <div className="text-2xl font-bold text-rose-700 mt-2">
            {summary ? summary.failedCount : '...'}
          </div>
          <span className="text-[11px] text-rose-600 font-semibold mt-1 block">
            Bank decline or expired session
          </span>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === 'transactions'
                ? 'bg-[#1A1A2E] text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Transactions Ledger ({transactions.length})
          </button>
          <button
            onClick={() => setActiveTab('refunds')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeTab === 'refunds'
                ? 'bg-[#1A1A2E] text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Refunds & Adjustments ({refunds.length})
          </button>
        </div>

        {activeTab === 'transactions' && (
          <div className="flex items-center gap-3">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 font-semibold text-gray-700 focus:outline-none"
            >
              <option value="all">All Payment Methods</option>
              <option value="upi">UPI (GPay / PhonePe / Paytm)</option>
              <option value="card">Credit / Debit Card</option>
              <option value="netbanking">Net Banking</option>
              <option value="cod">Cash on Delivery</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 font-semibold text-gray-700 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="captured">Captured</option>
              <option value="refunded">Refunded</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        )}
      </div>

      {/* Tables */}
      {activeTab === 'transactions' ? (
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
                <tr>
                  <th className="py-3 px-6">Transaction ID</th>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Gateway</th>
                  <th className="py-3 px-4">Gateway Ref ID</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-6 text-right">Amount (INR)</th>
                  <th className="py-3 px-6 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
                {transactions.map((tx: any, idx: number) => {
                  const statusBadge =
                    tx.status === 'captured'
                      ? 'bg-emerald-100 text-emerald-800'
                      : tx.status === 'refunded'
                      ? 'bg-amber-100 text-amber-800'
                      : tx.status === 'pending'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-rose-100 text-rose-800';

                  return (
                    <tr key={idx} className="hover:bg-gray-50/80 transition">
                      <td className="py-3.5 px-6 font-mono font-bold text-[#1A1A2E]">{tx.transactionId}</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-blue-700">{tx.orderNumber}</td>
                      <td className="py-3.5 px-4 font-bold uppercase text-gray-700">{tx.paymentMethod}</td>
                      <td className="py-3.5 px-4 capitalize text-gray-600">{tx.gateway}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">
                        {tx.gatewayTransactionId || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${statusBadge}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono font-bold text-[#1A1A2E]">
                        ₹{((tx.amountPaise || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-6 text-right text-gray-500 text-[11px]">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
                <tr>
                  <th className="py-3 px-6">Refund ID</th>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-6">Reason</th>
                  <th className="py-3 px-4">Gateway Refund Ref</th>
                  <th className="py-3 px-4">Processed By</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-6 text-right">Refund Amount (INR)</th>
                  <th className="py-3 px-6 text-right">Processed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
                {refunds.map((ref: any, idx: number) => (
                  <tr key={idx} className="hover:bg-gray-50/80 transition">
                    <td className="py-3.5 px-6 font-mono font-bold text-[#1A1A2E]">{ref.refundNumber}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-blue-700">{ref.orderNumber}</td>
                    <td className="py-3.5 px-6 text-gray-700">{ref.reason}</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-gray-500">
                      {ref.gatewayRefundId || '-'}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-gray-600">{ref.processedBy}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] uppercase bg-emerald-100 text-emerald-800">
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold text-amber-800">
                      ₹{((ref.amountPaise || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-6 text-right text-gray-500 text-[11px]">
                      {new Date(ref.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
