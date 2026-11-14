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

interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

const INITIAL_CUSTOMERS: CustomerItem[] = [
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

  const handleToggleStatus = (id: string) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' }
          : c
      )
    );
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

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by customer name, email, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black transition"
          />
        </div>
        <div className="text-xs text-gray-500 font-mono">
          Showing {filtered.length} verified customers
        </div>
      </div>

      {/* Customer Registry Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">Customer</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Orders Placed</th>
                <th className="py-3.5 px-4">Lifetime Value (LTV)</th>
                <th className="py-3.5 px-4">Joined Date</th>
                <th className="py-3.5 px-4">Account Status</th>
                <th className="py-3.5 px-6 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6">
                    <div className="font-bold text-[#1A1A2E]">{cust.name}</div>
                    <div className="text-[11px] text-gray-400 font-mono">ID: {cust.id}</div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1.5 text-gray-700">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <span>{cust.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500 mt-0.5 font-mono">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>{cust.phone}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-gray-700">{cust.city}</td>
                  <td className="py-4 px-4 font-bold text-gray-800">
                    <span className="inline-flex items-center gap-1">
                      <ShoppingBag className="w-3 h-3 text-gray-400" />
                      <span>{cust.totalOrders}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-[#1A1A2E]">
                    ₹{cust.totalSpent.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4 text-gray-500">{cust.joinedDate}</td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        cust.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
                          : 'bg-red-50 text-red-600 border border-red-200'
                      }`}
                    >
                      {cust.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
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
