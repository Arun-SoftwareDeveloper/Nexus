'use client';

import React from 'react';
import Link from 'next/link';
import { Search, LayoutDashboard, ArrowLeft, Package, Boxes, ShoppingCart } from 'lucide-react';

export default function AdminNotFound() {
  return (
    <div className="min-h-screen bg-[#0F141C] text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-lg w-full bg-[#161F2B] border border-[#2B394A] rounded-2xl p-8 text-center shadow-2xl">
        <div className="w-16 h-16 mx-auto bg-[#E8C547]/10 border border-[#E8C547]/30 rounded-2xl flex items-center justify-center mb-5">
          <Search className="w-8 h-8 text-[#E8C547]" />
        </div>

        <div className="text-xs font-mono font-bold text-[#E8C547] uppercase tracking-wider mb-2">
          HTTP 404 &bull; Resource Not Found
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 font-serif">
          Workstation View Not Found
        </h1>

        <p className="text-xs sm:text-sm text-gray-400 mb-8 leading-relaxed">
          The requested admin workstation route or record does not exist or may have been migrated to another business pillar.
        </p>

        {/* Quick Links */}
        <div className="grid grid-cols-3 gap-2 mb-8 text-left">
          <Link
            href="/"
            className="p-3 bg-[#0E131A] hover:bg-[#1A2634] border border-[#2B394A] rounded-xl transition text-center group"
          >
            <LayoutDashboard className="w-5 h-5 mx-auto mb-1 text-gray-400 group-hover:text-[#E8C547] transition" />
            <div className="text-[11px] font-semibold text-gray-200">Dashboard</div>
          </Link>

          <Link
            href="/orders"
            className="p-3 bg-[#0E131A] hover:bg-[#1A2634] border border-[#2B394A] rounded-xl transition text-center group"
          >
            <ShoppingCart className="w-5 h-5 mx-auto mb-1 text-gray-400 group-hover:text-[#E8C547] transition" />
            <div className="text-[11px] font-semibold text-gray-200">Orders</div>
          </Link>

          <Link
            href="/inventory"
            className="p-3 bg-[#0E131A] hover:bg-[#1A2634] border border-[#2B394A] rounded-xl transition text-center group"
          >
            <Boxes className="w-5 h-5 mx-auto mb-1 text-gray-400 group-hover:text-[#E8C547] transition" />
            <div className="text-[11px] font-semibold text-gray-200">Inventory</div>
          </Link>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 bg-gradient-to-r from-[#E8C547] to-[#D4AF37] hover:from-[#F0D060] hover:to-[#E8C547] text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow-lg flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Command Centre</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
