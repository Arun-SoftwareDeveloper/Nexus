'use client';

import React, { useState, useEffect } from 'react';
import { Package, Truck, ArrowLeft, ArrowRight, Printer, AlertTriangle } from 'lucide-react';

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState([
    {
      orderNumber: 'NX-2026-0089',
      date: '14 Nov 2026',
      status: 'PACKED',
      itemsCount: 1,
      total: 7649,
      itemTitle: 'Double-Breasted Wool-Cashmere Blazer',
      itemImage: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
      awbCode: 'SR-8839201',
    },
  ]);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <a href="/account" className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Account Profile</span>
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Your Order History</h1>
          <p className="text-xs text-gray-500 mt-1">Review live delivery status, printable tax invoices, and return requests</p>
        </div>

        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord.orderNumber} className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between items-center pb-4 border-b border-[#E8E8E4] gap-2">
                <div>
                  <span className="text-[11px] text-gray-400 block">ORDER ID</span>
                  <span className="text-sm font-mono font-bold text-[#1A1A2E]">{ord.orderNumber}</span>
                </div>
                <div>
                  <span className="text-[11px] text-gray-400 block">ORDER DATE</span>
                  <span className="text-xs font-semibold">{ord.date}</span>
                </div>
                <div>
                  <span className="text-[11px] text-gray-400 block">TOTAL PAID</span>
                  <span className="text-xs font-bold text-[#1A1A2E]">₹{ord.total.toLocaleString('en-IN')}</span>
                </div>
                <div>
                  <span className="text-[11px] text-gray-400 block mb-0.5">STATUS</span>
                  <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                    {ord.status}
                  </span>
                </div>
              </div>

              <div className="flex gap-4 items-center">
                <img src={ord.itemImage} alt={ord.itemTitle} className="w-16 h-20 object-cover rounded-xl" />
                <div className="flex-1">
                  <h3 className="font-serif text-sm font-bold text-[#1A1A2E]">{ord.itemTitle}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Size 40 (M) &bull; Qty: 1</p>
                  {ord.awbCode && (
                    <span className="text-xs text-[#2D7A5F] flex items-center gap-1 mt-1 font-mono">
                      <Truck className="w-3.5 h-3.5" />
                      <span>Tracking ID: {ord.awbCode} (BlueDart)</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <a
                    href={`/account/orders/${ord.orderNumber}`}
                    className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition text-center"
                  >
                    Track Shipment
                  </a>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 border border-[#E8E8E4] rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-100 transition flex items-center justify-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Tax Invoice</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
