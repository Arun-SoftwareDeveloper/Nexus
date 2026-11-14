'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  User,
  Layers,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  FileCheck2,
} from 'lucide-react';

export default function ApprovalManagementPage() {
  const [data, setData] = useState<any>(null);
  const [status, setStatus] = useState('PENDING');
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [comment, setComment] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchApprovals = () => {
    setLoading(true);
    setActionError(null);
    fetch(`/api/admin/approvals?status=${status}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setData(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApprovals();
  }, [status]);

  const handleReview = async (requestId: string, decision: 'APPROVED' | 'REJECTED') => {
    setReviewingId(requestId);
    setActionError(null);
    try {
      // Use logged in admin or SuperAdmin persona
      const approver = {
        id: 'adm_super_01',
        email: 'superadmin@demo.com',
        name: 'Vikram Sengupta',
        role: 'superadmin',
      };

      const res = await fetch(`/api/admin/approvals/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          approver,
          comments: comment || (decision === 'APPROVED' ? 'Approved by SuperAdmin' : 'Rejected after review'),
        }),
      });

      const resData = await res.json();
      if (resData.success) {
        setComment('');
        fetchApprovals();
      } else {
        setActionError(resData.error || 'Failed to process approval.');
      }
    } catch (err: any) {
      setActionError(err.message || 'Network error.');
    } finally {
      setReviewingId(null);
    }
  };

  const requests = data?.requests || [];
  const pendingCount = data?.pendingCount || 0;
  const totalCount = data?.totalCount || 0;

  return (
    <AdminShell
      title="Enterprise Maker-Checker Approval Governance"
      subtitle="Centralized authorization gatekeeper for high-risk actions: product deletions, price overrides, inventory revisions, and refunds."
      actions={
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-amber-100 text-amber-900 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-amber-200">
            <Clock className="w-3.5 h-3.5" />
            <span>{pendingCount} Pending Review</span>
          </span>
        </div>
      }
    >
      {/* Error Alert Banner */}
      {actionError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            onClick={() => setActionError(null)}
            className="text-[11px] font-bold text-rose-600 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Governance Explanation Strip */}
      <div className="p-4 bg-[#1A1A2E] text-white rounded-2xl flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-white">Dual-Control Maker-Checker Enforcement</div>
            <div className="text-[11px] text-gray-300">
              Actions submitted by operators require independent SuperAdmin signoff prior to primary database mutation.
            </div>
          </div>
        </div>
        <div className="text-[11px] font-mono text-[#E8C547] bg-white/10 px-2 py-1 rounded">
          Active Policy: Strict Segregation
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-[#E8E8E4] shadow-sm flex items-center gap-2">
        {['PENDING', 'APPROVED', 'REJECTED', 'all'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
              status === s
                ? 'bg-[#1A1A2E] text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {s === 'all' ? `All Requests (${totalCount})` : s === 'PENDING' ? `Pending (${pendingCount})` : s}
          </button>
        ))}
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {requests.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#E8E8E4] shadow-sm text-gray-400 text-xs">
            No approval requests found for filter "{status}".
          </div>
        ) : (
          requests.map((req: any) => {
            const isPending = req.status === 'PENDING';
            const isApproved = req.status === 'APPROVED';
            const isRejected = req.status === 'REJECTED';
            const isBusy = reviewingId === req.requestId;

            const badgeClass = isPending
              ? 'bg-amber-100 text-amber-900 border-amber-200'
              : isApproved
              ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
              : 'bg-rose-100 text-rose-900 border-rose-200';

            return (
              <div
                key={req.requestId}
                className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4 transition hover:border-gray-300"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-[#1A1A2E]">{req.requestId}</span>
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full border ${badgeClass}`}>
                      {req.status}
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 text-gray-700 rounded uppercase">
                      {req.requestType.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-xs text-gray-500 flex items-center gap-3">
                    <span>
                      Submitted by: <strong className="text-gray-800">{req.requestedBy.name}</strong> ({req.requestedBy.role})
                    </span>
                    <span>&bull;</span>
                    <span>{new Date(req.createdAt).toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Target Entity & Justification */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-gray-50 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                      Target Entity Reference
                    </span>
                    <div className="font-bold text-[#1A1A2E]">
                      {req.entityReference.label}
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">
                      Type: {req.entityReference.entityType} | ID: {req.entityReference.entityId}
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-xl space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                      Business Justification / Reason
                    </span>
                    <p className="text-gray-700 italic">"{req.reason}"</p>
                  </div>
                </div>

                {/* Proposed vs Current Diff View */}
                <div className="border border-gray-100 rounded-xl p-4 bg-[#FAFAF8] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                    Configuration Mutation Specification (Diff)
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                    <div className="p-3 bg-white border border-gray-200 rounded-lg">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">Current State</span>
                      <pre className="text-gray-700 whitespace-pre-wrap text-[11px]">
                        {JSON.stringify(req.currentValue || 'None recorded', null, 2)}
                      </pre>
                    </div>

                    <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-lg">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase block mb-1">Proposed State</span>
                      <pre className="text-emerald-900 whitespace-pre-wrap text-[11px]">
                        {JSON.stringify(req.proposedValue, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>

                {/* Execution Result (if approved) */}
                {req.executionResult && (
                  <div className={`p-3 rounded-xl text-xs flex items-center justify-between ${
                    req.executionResult.success ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span>
                        Database Mutation: {req.executionResult.success ? 'Successfully Committed to Live Models' : req.executionResult.error}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">
                      {new Date(req.executionResult.executedAt).toLocaleTimeString('en-IN')}
                    </span>
                  </div>
                )}

                {/* Reviewer / Decision Footer */}
                {isPending ? (
                  <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <input
                      type="text"
                      placeholder="Optional reviewer notes or audit rationale..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="flex-1 text-xs px-3 py-2 border rounded-xl border-gray-200 focus:outline-none focus:border-[#1A1A2E]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        disabled={isBusy}
                        onClick={() => handleReview(req.requestId, 'REJECTED')}
                        className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 text-xs font-bold rounded-xl transition"
                      >
                        Reject
                      </button>
                      <button
                        disabled={isBusy}
                        onClick={() => handleReview(req.requestId, 'APPROVED')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow transition"
                      >
                        {isBusy ? 'Processing...' : 'Approve & Execute Action'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <span>
                      Reviewed by: <strong className="text-gray-800">{req.reviewedBy?.name || 'Authorized Approver'}</strong> ({req.reviewedBy?.email})
                    </span>
                    {req.approvalComments && (
                      <span className="italic">Note: "{req.approvalComments}"</span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </AdminShell>
  );
}
