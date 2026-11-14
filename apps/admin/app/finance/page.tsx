'use client';

import React, { useState } from 'react';
import {
  BadgeIndianRupee,
  Download,
  Calendar,
  TrendingUp,
  FileSpreadsheet,
  ArrowUpRight,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface GSTEntry {
  state: string;
  type: 'Intra-State (CGST+SGST)' | 'Inter-State (IGST)';
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
}

const GST_DATA: GSTEntry[] = [
  {
    state: 'Maharashtra (Home)',
    type: 'Intra-State (CGST+SGST)',
    taxableValue: 1420500,
    cgst: 85230,
    sgst: 85230,
    igst: 0,
    totalTax: 170460,
  },
  {
    state: 'Karnataka',
    type: 'Inter-State (IGST)',
    taxableValue: 685000,
    cgst: 0,
    sgst: 0,
    igst: 82200,
    totalTax: 82200,
  },
  {
    state: 'Delhi (NCT)',
    type: 'Inter-State (IGST)',
    taxableValue: 540000,
    cgst: 0,
    sgst: 0,
    igst: 64800,
    totalTax: 64800,
  },
  {
    state: 'Tamil Nadu',
    type: 'Inter-State (IGST)',
    taxableValue: 390000,
    cgst: 0,
    sgst: 0,
    igst: 46800,
    totalTax: 46800,
  },
  {
    state: 'Telangana',
    type: 'Inter-State (IGST)',
    taxableValue: 280000,
    cgst: 0,
    sgst: 0,
    igst: 33600,
    totalTax: 33600,
  },
];

export default function AdminFinancePage() {
  const [selectedMonth, setSelectedMonth] = useState('November 2026');

  const totalTaxable = GST_DATA.reduce((acc, curr) => acc + curr.taxableValue, 0);
  const totalTaxLiability = GST_DATA.reduce((acc, curr) => acc + curr.totalTax, 0);

  return (
    <AdminShell
      title="GST & Financial Settlement Telemetry"
      subtitle="Monthly tax liability, state-wise GSTR-1 preparation, and automated Razorpay net disbursements."
      actions={
        <button
          onClick={() => alert('Exporting GSTR-1 CSV Report for filing...')}
          className="px-3.5 py-1.5 bg-[#1A1A2E] hover:bg-black text-white rounded-lg text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export GSTR-1 CSV</span>
        </button>
      }
    >
      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Net Taxable Turnover
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">₹{totalTaxable.toLocaleString('en-IN')}</div>
          <p className="text-[11px] text-gray-400 mt-1">GSTR-1 Table 4 & 5 value</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Total GST Accrued
          </div>
          <div className="text-2xl font-bold text-[#2D7A5F]">₹{totalTaxLiability.toLocaleString('en-IN')}</div>
          <p className="text-[11px] text-gray-400 mt-1">Output tax payable (12% avg)</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Razorpay MDR Fees
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">₹66,310</div>
          <p className="text-[11px] text-gray-400 mt-1">2% gateway processing fee</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B] mb-2">
            Net Bank Disbursed
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">₹32,49,190</div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">T+1 Settled to HDFC</p>
        </div>
      </div>

      {/* State-wise GST Breakdown Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="text-sm font-bold text-[#1A1A2E]">State-wise Sales & GST Matrix (GSTR-1 Ready)</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Intra-state sales routed to CGST (6%) + SGST (6%); Inter-state sales to IGST (12%).
            </p>
          </div>
          <span className="text-xs font-mono font-bold bg-white px-3 py-1.5 rounded-lg border border-[#E8E8E4]">
            Period: {selectedMonth}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">Destination State</th>
                <th className="py-3.5 px-4">Supply Classification</th>
                <th className="py-3.5 px-4">Taxable Value</th>
                <th className="py-3.5 px-4">CGST (6%)</th>
                <th className="py-3.5 px-4">SGST (6%)</th>
                <th className="py-3.5 px-4">IGST (12%)</th>
                <th className="py-3.5 px-6 text-right">Total GST Accrued</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {GST_DATA.map((entry, idx) => (
                <tr key={idx} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6 font-semibold text-[#1A1A2E]">{entry.state}</td>
                  <td className="py-4 px-4 text-gray-600">{entry.type}</td>
                  <td className="py-4 px-4 font-bold text-gray-800">
                    ₹{entry.taxableValue.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4 font-mono text-gray-600">
                    {entry.cgst > 0 ? `₹${entry.cgst.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="py-4 px-4 font-mono text-gray-600">
                    {entry.sgst > 0 ? `₹${entry.sgst.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="py-4 px-4 font-mono text-gray-600">
                    {entry.igst > 0 ? `₹${entry.igst.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="py-4 px-6 text-right font-bold text-[#2D7A5F]">
                    ₹{entry.totalTax.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-[#FAFAF8] border-t-2 border-[#E8E8E4] font-bold text-[#1A1A2E]">
              <tr>
                <td className="py-4 px-6" colSpan={2}>
                  Consolidated Total
                </td>
                <td className="py-4 px-4">₹{totalTaxable.toLocaleString('en-IN')}</td>
                <td className="py-4 px-4">₹85,230</td>
                <td className="py-4 px-4">₹85,230</td>
                <td className="py-4 px-4">₹2,27,400</td>
                <td className="py-4 px-6 text-right text-base text-[#2D7A5F]">
                  ₹{totalTaxLiability.toLocaleString('en-IN')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
