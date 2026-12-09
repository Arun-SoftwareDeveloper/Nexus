'use client';

import React, { useState, useMemo } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { SmartGrid, SmartGridColumn } from '@/components/ui/SmartGrid';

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
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'DENIED' | 'FLAGGED'>('ALL');

  const filtered = useMemo(() => {
    if (statusFilter === 'ALL') return AUDIT_LOGS;
    return AUDIT_LOGS.filter((log) => log.status === statusFilter);
  }, [statusFilter]);

  const columns: SmartGridColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp (IST)',
      maxWidthClass: 'max-w-[170px]',
      nowrap: true,
      sortValue: (row) => row.timestamp,
      accessor: (row) => <span className="font-mono text-gray-500">{row.timestamp}</span>,
      tooltipAccessor: (row) => row.timestamp,
    },
    {
      key: 'adminEmail',
      header: 'Operator',
      maxWidthClass: 'max-w-[200px]',
      sortValue: (row) => row.adminEmail,
      accessor: (row) => <span className="font-semibold text-[#1A1A2E]">{row.adminEmail}</span>,
      tooltipAccessor: (row) => row.adminEmail,
    },
    {
      key: 'action',
      header: 'Action',
      maxWidthClass: 'max-w-[190px]',
      nowrap: true,
      sortValue: (row) => row.action,
      accessor: (row) => (
        <span className="px-2 py-0.5 bg-gray-100 rounded text-[11px] font-mono font-bold text-[#1A1A2E] border border-gray-200">
          {row.action}
        </span>
      ),
      tooltipAccessor: (row) => row.action,
    },
    {
      key: 'resource',
      header: 'Resource Target',
      maxWidthClass: 'max-w-[200px]',
      sortValue: (row) => `${row.resource} (${row.resourceId})`,
      accessor: (row) => (
        <span className="font-mono text-gray-700">
          {row.resource} ({row.resourceId})
        </span>
      ),
      tooltipAccessor: (row) => `${row.resource} (${row.resourceId})`,
    },
    {
      key: 'details',
      header: 'Audit Details',
      maxWidthClass: 'max-w-[240px]',
      expandedWidthClass: 'min-w-[280px] max-w-md whitespace-normal',
      sortValue: (row) => row.details,
      accessor: (row) => <span className="text-gray-600">{row.details}</span>,
      tooltipAccessor: (row) => row.details,
    },
    {
      key: 'ipAddress',
      header: 'Origin IP',
      maxWidthClass: 'max-w-[130px]',
      nowrap: true,
      sortValue: (row) => row.ipAddress,
      accessor: (row) => <span className="font-mono text-gray-400">{row.ipAddress}</span>,
      tooltipAccessor: (row) => row.ipAddress,
    },
    {
      key: 'status',
      header: 'Verification',
      align: 'right',
      truncate: false,
      nowrap: true,
      sortValue: (row) => row.status,
      accessor: (row) => (
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
            row.status === 'SUCCESS'
              ? 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
              : row.status === 'DENIED'
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <AdminShell
      title="Immutable Audit & Security Trail"
      subtitle="SOC-2 and ISO 27001 compliant append-only ledger tracking all administrative write operations."
    >
      <SmartGrid<AuditLogEntry>
        title="Security & Operations Ledger"
        subtitle="Click a row arrow to inspect full audit payload or hover any truncated cell."
        data={filtered}
        columns={columns}
        rowKey={(row) => row.id}
        searchPlaceholder="Search action, operator email, resource..."
        searchFilter={(row, term) =>
          row.action.toLowerCase().includes(term) ||
          row.adminEmail.toLowerCase().includes(term) ||
          row.resourceId.toLowerCase().includes(term) ||
          row.details.toLowerCase().includes(term)
        }
        toolbarExtra={
          <div className="flex items-center gap-2">
            {(['ALL', 'SUCCESS', 'DENIED', 'FLAGGED'] as const).map((st) => (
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
        }
        renderExpandedRow={(row) => (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                Operator & Origin
              </span>
              <div className="font-semibold text-[#1A1A2E]">{row.adminEmail}</div>
              <div className="font-mono text-gray-500 mt-0.5">IP: {row.ipAddress}</div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                Target Resource
              </span>
              <div className="font-mono text-[#1A1A2E]">
                {row.resource} ({row.resourceId})
              </div>
              <div className="text-gray-500 mt-0.5">{row.timestamp}</div>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-gray-400 block mb-1">
                Full Audit Details
              </span>
              <p className="text-gray-700 leading-relaxed">{row.details}</p>
            </div>
          </div>
        )}
      />
    </AdminShell>
  );
}
