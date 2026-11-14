'use client';

import React, { useState } from 'react';
import {
  FileText,
  Search,
  Shield,
  Clock,
  Filter,
  CheckCircle2,
  Terminal,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface AuditLogEntry {
  id: string;
  adminEmail: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  status: 'SUCCESS' | 'DENIED' | 'FLAGGED';
  timestamp: string;
  details: string;
}

const AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud_108',
    adminEmail: 'superadmin@nexus-store.com',
    action: 'ORDER_DISPATCH_AWB',
    resource: 'Order',
    resourceId: 'NX-2026-0089',
    ipAddress: '103.21.124.90',
    status: 'SUCCESS',
    timestamp: '2026-11-14 12:15:32 IST',
    details: 'Generated Shiprocket AWB SR-8839201 via Delhivery Surface',
  },
  {
    id: 'aud_107',
    adminEmail: 'superadmin@nexus-store.com',
    action: 'INVENTORY_RECONCILE',
    resource: 'ProductVariant',
    resourceId: 'NX-BLZ-001-40',
    ipAddress: '103.21.124.90',
    status: 'SUCCESS',
    timestamp: '2026-11-14 11:40:10 IST',
    details: 'Adjusted physical safety stock +5 units for warehouse bay 4B',
  },
  {
    id: 'aud_106',
    adminEmail: 'ops.manager@nexus-store.com',
    action: 'COUPON_CREATE',
    resource: 'Coupon',
    resourceId: 'FESTIVE25',
    ipAddress: '115.99.201.44',
    status: 'SUCCESS',
    timestamp: '2026-11-14 10:12:05 IST',
    details: 'Created 25% discount coupon capped at ₹2,500 with 200 usage quota',
  },
  {
    id: 'aud_105',
    adminEmail: 'anonymous_attacker',
    action: 'ADMIN_LOGIN_ATTEMPT',
    resource: 'AdminAuth',
    resourceId: 'admin@nexus-store.com',
    ipAddress: '45.154.255.8',
    status: 'DENIED',
    timestamp: '2026-11-14 04:22:18 IST',
    details: 'Failed password verification. Blocked by Redis sliding window rate limiter',
  },
  {
    id: 'aud_104',
    adminEmail: 'superadmin@nexus-store.com',
    action: 'SYSTEM_SETTINGS_UPDATE',
    resource: 'SystemSetting',
    resourceId: 'global_commerce_config',
    ipAddress: '103.21.124.90',
    status: 'SUCCESS',
    timestamp: '2026-11-13 18:30:00 IST',
    details: 'Updated free shipping ceiling to ₹999 and COD threshold to ₹5,000',
  },
];

export default function AdminAuditPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = AUDIT_LOGS.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.adminEmail.toLowerCase().includes(search.toLowerCase()) ||
      log.resourceId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminShell
      title="Immutable Audit & Security Trail"
      subtitle="SOC-2 and ISO 27001 compliant append-only ledger tracking all administrative write operations."
    >
      {/* Controls */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search action, operator email, resource..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black transition"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'SUCCESS', 'DENIED', 'FLAGGED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#1A1A2E] text-white'
                  : 'bg-[#FAFAF8] text-gray-600 hover:text-black border border-[#E8E8E4]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">Timestamp (IST)</th>
                <th className="py-3.5 px-4">Operator</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Resource Target</th>
                <th className="py-3.5 px-4">Audit Details</th>
                <th className="py-3.5 px-4">Origin IP</th>
                <th className="py-3.5 px-6 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50/80 transition font-mono">
                  <td className="py-4 px-6 text-gray-500 whitespace-nowrap">{log.timestamp}</td>
                  <td className="py-4 px-4 font-sans font-semibold text-[#1A1A2E] whitespace-nowrap">
                    {log.adminEmail}
                  </td>
                  <td className="py-4 px-4 font-bold text-[#1A1A2E] whitespace-nowrap">
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-[11px] border border-gray-200">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-gray-700 whitespace-nowrap">
                    {log.resource} ({log.resourceId})
                  </td>
                  <td className="py-4 px-4 font-sans text-gray-600 max-w-sm">{log.details}</td>
                  <td className="py-4 px-4 text-gray-400">{log.ipAddress}</td>
                  <td className="py-4 px-6 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
                          : log.status === 'DENIED'
                            ? 'bg-red-50 text-red-600 border border-red-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {log.status}
                    </span>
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
