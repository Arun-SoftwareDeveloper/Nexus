'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, Clock, Truck, Package, Printer, ArrowLeft, RotateCcw } from 'lucide-react';

export default function OrderTrackingDetailPage() {
  const params = useParams();
  const orderNumber = (params?.orderNumber as string) || 'NX-2026-0089';

  const [returnRequested, setReturnRequested] = useState(false);

  const steps = [
    { title: 'Order Confirmed', time: '14 Nov 2026, 10:15 AM', done: true },
    { title: 'Processing & Quality Check', time: '14 Nov 2026, 12:45 PM', done: true },
    { title: 'Packed at Hub', time: '14 Nov 2026, 03:30 PM', done: true },
    { title: 'Handed to Courier (AWB #8839201)', time: 'Expected 15 Nov', done: false },
    { title: 'Delivered', time: 'Estimated 17 Nov', done: false },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <a href="/account/orders" className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Orders</span>
          </a>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-gray-400 block uppercase tracking-widest">Shipment Tracking</span>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E] mt-1">{orderNumber}</h1>
            <p className="text-xs text-gray-500 mt-1">Carried by BlueDart Express &bull; Air Priority</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-white border border-[#E8E8E4] rounded-xl text-xs font-semibold hover:bg-gray-50 transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Tax Invoice</span>
            </button>
          </div>
        </div>

        {/* Tracking Timeline Stepper */}
        <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-6">
          <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Fulfillment Milestones</h2>
          
          <div className="space-y-8 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-gray-200">
            {steps.map((st, idx) => (
              <div key={idx} className="relative flex items-start gap-5">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 ${
                    st.done
                      ? 'bg-[#1A1A2E] text-[#E8C547]'
                      : 'bg-white border-2 border-gray-300 text-gray-400'
                  }`}
                >
                  {st.done ? '✓' : idx + 1}
                </div>
                <div className="flex-1">
                  <h4 className={`text-xs font-bold ${st.done ? 'text-[#1A1A1A]' : 'text-gray-400'}`}>
                    {st.title}
                  </h4>
                  <span className="text-[11px] text-gray-400 block mt-0.5">{st.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Return Guarantee Box */}
        <div className="p-6 bg-white rounded-2xl border border-[#E8E8E4] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="font-serif text-base font-bold text-[#1A1A2E]">7-Day Easy Return Guarantee</h3>
            <p className="text-xs text-gray-500 mt-0.5">Complimentary return pickup available across India upon delivery</p>
          </div>
          {returnRequested ? (
            <span className="text-xs font-semibold text-[#2D7A5F] bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              Return Request Registered
            </span>
          ) : (
            <button
              onClick={() => setReturnRequested(true)}
              className="px-4 py-2 border border-[#E8E8E4] hover:border-black rounded-xl text-xs font-semibold transition"
            >
              Request Return
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
