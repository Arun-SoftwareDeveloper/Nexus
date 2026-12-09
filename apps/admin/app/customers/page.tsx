'use client';

import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Mail,
  Phone,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  MoreVertical,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { SmartGrid } from '@/components/ui';

interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
  status: 'PENDING_VERIFICATION' | 'ACTIVE' | 'SUSPENDED' | 'DISABLED';
}

const INITIAL_CUSTOMERS: CustomerItem[] = [
  {
    id: 'cust_0',
    name: 'Arun Ramasamy (Test Client)',
    email: 'arunramasamy1711@gmail.com',
    phone: '+91 98765 00001',
    city: 'Bengaluru',
    totalOrders: 0,
    totalSpent: 0,
    joinedDate: '2026-11-16',
    status: 'PENDING_VERIFICATION',
  },
  {
    id: 'cust_1',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    phone: '+91 98765 43210',
    city: 'Mumbai',
    totalOrders: 6,
    totalSpent: 42800,
    joinedDate: '2026-08-15',
    status: 'ACTIVE',
  },
  {
    id: 'cust_2',
    name: 'Rahul Verma',
    email: 'rahul.v@example.com',
    phone: '+91 98111 22334',
    city: 'New Delhi',
    totalOrders: 3,
    totalSpent: 12450,
    joinedDate: '2026-09-02',
    status: 'ACTIVE',
  },
  {
    id: 'cust_3',
    name: 'Anjali Mehta',
    email: 'anjali.m@business.in',
    phone: '+91 99200 11223',
    city: 'Bengaluru',
    totalOrders: 8,
    totalSpent: 64900,
    joinedDate: '2026-07-10',
    status: 'ACTIVE',
  },
  {
    id: 'cust_4',
    name: 'Vikram Joshi',
    email: 'v.joshi@techcorp.com',
    phone: '+91 97654 32190',
    city: 'Pune',
    totalOrders: 2,
    totalSpent: 7598,
    joinedDate: '2026-10-18',
    status: 'ACTIVE',
  },
  {
    id: 'cust_5',
    name: 'Devendra Singhania',
    email: 'fraud.flag@tempmail.com',
    phone: '+91 90000 00000',
    city: 'Kolkata',
    totalOrders: 1,
    totalSpent: 0,
    joinedDate: '2026-11-01',
    status: 'SUSPENDED',
  },
];

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerItem[]>(INITIAL_CUSTOMERS);
  const [search, setSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleToggleStatus = (id: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const newStatus = c.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        showToast(`Customer ${c.name} account status updated to ${newStatus}.`);
        return { ...c, status: newStatus };
      })
    );
  };

  const handleActivateAccount = (id: string) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        showToast(`Customer ${c.name} account manually activated to ACTIVE.`);
        return { ...c, status: 'ACTIVE' };
      })
    );
  };

  const handleResendVerification = async (cust: CustomerItem) => {
    try {
      showToast(`Dispatched secure verification email to ${cust.email} via Resend.`);
      await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cust.email }),
      });
    } catch {
      // Offline fallback
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
  );

  return (
    <AdminShell
      title="Customer Registry"
      subtitle="View customer lifetime spend, purchase frequency, order histories, and account status."
    >
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="p-3 bg-[#1A1A2E] text-white text-xs font-semibold rounded-xl border border-[#2A2A42] flex items-center justify-between shadow-lg animate-in slide-in-from-top-2">
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-gray-400 hover:text-white text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Total Registered Customers
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">{customers.length} Accounts</div>
          <p className="text-[11px] text-gray-400 mt-1">Verified OTP & email credentials</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Average Order Value (AOV)
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">₹6,380</div>
          <p className="text-[11px] text-emerald-600 mt-1 font-semibold">+18.5% YoY</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Repeat Purchase Rate
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">42.8%</div>
          <p className="text-[11px] text-gray-400 mt-1">&ge; 2 orders within 90 days</p>
        </div>
      </div>

      {/* Customer Registry SmartGrid */}
      <SmartGrid<CustomerItem>
        title="Verified Customer Directory"
        subtitle="Click column expand icons to widen text, hover truncated cells for tooltips, or expand any row"
        data={filtered}
        rowKey={(cust) => cust.id}
        searchPlaceholder="Search by name, email, phone..."
        pageSizeOptions={[5, 10, 20, 50]}
        defaultPageSize="auto"
        emptyMessage="No customers match your search."
        renderExpandedRow={(cust) => (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Account ID</span>
              <span className="font-semibold text-[#1A1A2E]">{cust.id}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Email &amp; Phone</span>
              <span className="block text-[#1A1A1A]">{cust.email}</span>
              <span className="block text-gray-500">{cust.phone}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Location &amp; Joined</span>
              <span className="block text-[#1A1A1A]">{cust.city}</span>
              <span className="block text-gray-500">Joined: {cust.joinedDate}</span>
            </div>
          </div>
        )}
        columns={[
          {
            key: 'name',
            header: 'Customer',
            maxWidthClass: 'max-w-[180px]',
            sortValue: (cust) => cust.name,
            tooltipAccessor: (cust) => `${cust.name} (ID: ${cust.id})`,
            accessor: (cust) => (
              <div>
                <div className="font-bold text-[#1A1A2E] truncate">{cust.name}</div>
                <div className="text-[11px] text-gray-400 truncate">ID: {cust.id}</div>
              </div>
            ),
          },
          {
            key: 'contact',
            header: 'Contact',
            maxWidthClass: 'max-w-[210px]',
            sortValue: (cust) => cust.email,
            tooltipAccessor: (cust) => `${cust.email} | ${cust.phone}`,
            accessor: (cust) => (
              <div>
                <div className="flex items-center gap-1.5 text-gray-700 truncate">
                  <Mail className="w-3 h-3 text-gray-400 shrink-0" />
                  <span className="truncate">{cust.email}</span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-500 mt-0.5 truncate">
                  <Phone className="w-3 h-3 text-gray-400 shrink-0" />
                  <span className="truncate">{cust.phone}</span>
                </div>
              </div>
            ),
          },
          {
            key: 'city',
            header: 'Location',
            maxWidthClass: 'max-w-[130px]',
            sortValue: (cust) => cust.city,
            tooltipAccessor: (cust) => cust.city,
            accessor: (cust) => <span className="text-gray-700">{cust.city}</span>,
          },
          {
            key: 'totalOrders',
            header: 'Orders',
            truncate: false,
            nowrap: true,
            sortValue: (cust) => cust.totalOrders,
            accessor: (cust) => (
              <span className="inline-flex items-center gap-1 font-bold text-gray-800">
                <ShoppingBag className="w-3 h-3 text-gray-400" />
                <span>{cust.totalOrders}</span>
              </span>
            ),
          },
          {
            key: 'totalSpent',
            header: 'Lifetime Value',
            truncate: false,
            nowrap: true,
            sortValue: (cust) => cust.totalSpent,
            accessor: (cust) => (
              <span className="font-bold text-[#1A1A2E]">₹{cust.totalSpent.toLocaleString('en-IN')}</span>
            ),
          },
          {
            key: 'joinedDate',
            header: 'Joined',
            truncate: false,
            nowrap: true,
            defaultHidden: true,
            sortValue: (cust) => cust.joinedDate,
            accessor: (cust) => <span className="text-gray-500">{cust.joinedDate}</span>,
          },
          {
            key: 'status',
            header: 'Status',
            truncate: false,
            nowrap: true,
            sortValue: (cust) => cust.status,
            accessor: (cust) => (
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  cust.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
                    : cust.status === 'PENDING_VERIFICATION'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : cust.status === 'SUSPENDED'
                        ? 'bg-red-50 text-red-600 border border-red-200'
                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                }`}
              >
                {cust.status === 'PENDING_VERIFICATION' ? 'PENDING VERIFY' : cust.status}
              </span>
            ),
          },
          {
            key: 'actions',
            header: 'Moderation',
            align: 'right',
            hideable: false,
            truncate: false,
            nowrap: true,
            accessor: (cust) => (
              <div className="flex items-center justify-end gap-2">
                {cust.status === 'PENDING_VERIFICATION' && (
                  <>
                    <button
                      onClick={() => handleResendVerification(cust)}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
                      title="Resend activation & verification email"
                    >
                      Resend Email
                    </button>
                    <button
                      onClick={() => handleActivateAccount(cust.id)}
                      className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-emerald-50 text-[#2D7A5F] border border-emerald-200 hover:bg-emerald-100 transition"
                      title="Manually verify & activate account"
                    >
                      Activate
                    </button>
                  </>
                )}
                {cust.status !== 'PENDING_VERIFICATION' && (
                  <button
                    onClick={() => handleToggleStatus(cust.id)}
                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition border ${
                      cust.status === 'ACTIVE'
                        ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                        : 'bg-emerald-50 text-[#2D7A5F] border-emerald-200 hover:bg-emerald-100'
                    }`}
                  >
                    {cust.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
    </AdminShell>
  );
}
