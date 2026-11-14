'use client';

import React from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Download,
  FileSpreadsheet,
  Boxes,
  Users,
  BadgeIndianRupee,
  FileText,
  CheckCircle,
} from 'lucide-react';

export default function ReportsExportCenterPage() {
  const reports = [
    {
      id: 'orders',
      title: 'Order Ledger & Fulfillment Transactions',
      description: 'Comprehensive historical order records with line item totals, customer shipping details, courier tracking AWBs, and payment statuses.',
      icon: FileSpreadsheet,
      badge: 'Operational',
      columns: ['Order Number', 'Date', 'Customer Name', 'City', 'State', 'Status', 'Payment Method', 'Gross Total'],
      url: '/api/admin/reports/export?type=orders',
    },
    {
      id: 'inventory',
      title: 'Catalog SKU Inventory & Asset Valuation',
      description: 'Complete breakdown of all 10,000+ variants across 5 categories, containing stock levels, cost prices (COGS), selling prices, and total warehouse asset values.',
      icon: Boxes,
      badge: 'Finance / Inventory',
      columns: ['SKU', 'Title', 'Brand', 'Size', 'Color', 'Selling Price', 'Cost Price', 'Stock', 'Valuation'],
      url: '/api/admin/reports/export?type=inventory',
    },
    {
      id: 'customers',
      title: 'Customer Registry & Regional Demographics',
      description: 'Active shopper base across 8 Indian states, complete with contact numbers, addresses, verification states, and account creation dates.',
      icon: Users,
      badge: 'CRM & Marketing',
      columns: ['Customer Name', 'Email', 'Phone', 'City', 'State', 'Verified Status', 'Created Date'],
      url: '/api/admin/reports/export?type=customers',
    },
  ];

  return (
    <AdminShell
      title="Enterprise Data Exports & CSV Intelligence Center"
      subtitle="Extract raw, untruncated tabular streams for external BI integration, tax filing, accountant reconciliation, and inventory auditing."
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((rep) => {
          const Icon = rep.icon;
          return (
            <div
              key={rep.id}
              className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-[#1A1A2E]">
                    <Icon className="w-5 h-5 text-[#1A1A2E]" />
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-50 text-blue-800 uppercase tracking-wider">
                    {rep.badge}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-[#1A1A2E]">{rep.title}</h3>
                <p className="text-xs text-gray-500 mt-2 leading-relaxed">{rep.description}</p>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    Export Schema Columns:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {rep.columns.map((c, i) => (
                      <span key={i} className="px-1.5 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-mono rounded">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <a
                  href={rep.url}
                  download
                  className="w-full py-2.5 px-4 bg-[#1A1A2E] hover:bg-[#2A2A42] text-white text-xs font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4 text-[#E8C547]" />
                  <span>Download Live CSV</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
