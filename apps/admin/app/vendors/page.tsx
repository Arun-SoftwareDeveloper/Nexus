'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  Plus,
  Star,
  CheckCircle2,
  Mail,
  Phone,
  BadgePercent,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function VendorsAdminPage() {
  const [vendors, setVendors] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/vendors')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setVendors(data.data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <AdminShell
      title="Marketplace Vendors & Supplier Directory"
      subtitle="Third-party luxury brand onboarding, contract commission terms, and automated merchant disbursements."
    >
      <div className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Approved Merchant Network</h3>
            <p className="text-xs text-gray-500 mt-0.5">Automated 14-day escrow and commission retention</p>
          </div>
          <span className="text-xs font-mono font-bold bg-white px-3 py-1.5 rounded-xl border border-[#E8E8E4]">
            {vendors.length} Active Partners
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">Brand / Merchant</th>
                <th className="py-3 px-4">Legal Entity & GSTIN</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Commission</th>
                <th className="py-3 px-4">Active SKUs</th>
                <th className="py-3 px-4">Total Disbursed</th>
                <th className="py-3 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {vendors.map((v) => (
                <tr key={v.email} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6">
                    <div className="font-bold text-[#1A1A2E] text-sm">{v.storeName}</div>
                    <div className="flex items-center gap-1 text-[#E8C547] text-[11px] font-bold mt-0.5">
                      <Star className="w-3 h-3 fill-[#E8C547]" />
                      <span>{v.rating} Merchant Score</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-gray-800">{v.legalEntity}</div>
                    <div className="font-mono text-gray-400 text-[11px]">{v.gstin}</div>
                  </td>
                  <td className="py-4 px-4 text-gray-600">
                    <div>{v.email}</div>
                    <div className="text-[11px] text-gray-400 font-mono">{v.phone}</div>
                  </td>
                  <td className="py-4 px-4 font-bold text-indigo-700 font-mono">
                    {v.commissionRate}%
                  </td>
                  <td className="py-4 px-4 font-bold">{v.totalProducts} items</td>
                  <td className="py-4 px-4 font-bold text-[#1A1A2E]">
                    ₹{(v.totalPayouts || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-[#2D7A5F] border border-emerald-200">
                      {v.status}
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
