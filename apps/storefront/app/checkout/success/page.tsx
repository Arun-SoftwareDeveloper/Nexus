'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Package, ArrowRight, Printer } from 'lucide-react';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams?.get('orderNumber') || `NX-2026-${Math.floor(10000 + Math.random() * 90000)}`;
  const method = searchParams?.get('method') || 'razorpay';

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      {/* Header */}
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
        </div>
      </header>

      {/* Main Success Container */}
      <main className="max-w-xl mx-auto px-6 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-[#2D7A5F] flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#2D7A5F]">Order Successfully Confirmed</span>
          <h1 className="font-serif text-3xl font-bold text-[#1A1A2E] mt-1">Thank You for Your Order</h1>
          <p className="text-xs text-gray-500 mt-2 max-w-md mx-auto leading-relaxed">
            Your payment via {method === 'cod' ? 'Cash on Delivery' : 'Razorpay Gateway'} has been verified and registered with our logistics team.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm text-left space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
            <span className="text-xs text-gray-500">Order Reference</span>
            <span className="text-sm font-mono font-bold text-[#1A1A2E]">{orderNumber}</span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
            <span className="text-xs text-gray-500">Payment Status</span>
            <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-[#2D7A5F] border border-emerald-200">
              {method === 'cod' ? 'Payment on Delivery' : 'Paid & Verified'}
            </span>
          </div>
          <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
            <span className="text-xs text-gray-500">Courier Partner</span>
            <span className="text-xs font-semibold text-[#1A1A1A]">BlueDart / Shiprocket Express</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-500">Estimated Handover</span>
            <span className="text-xs font-semibold text-[#1A1A1A]">2 - 3 Business Days</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={`/account/orders`}
            className="flex-1 py-3 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl transition shadow-md flex items-center justify-center gap-2"
          >
            <Package className="w-4 h-4 text-[#E8C547]" />
            <span>View Order History</span>
          </a>
          <button
            onClick={() => window.print()}
            className="px-5 py-3 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-[#1A1A1A] text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>

        <p className="text-[11px] text-gray-400">
          A confirmation email with your tax invoice and tracking code has been dispatched.
        </p>
      </main>

      {/* Footer Note */}
      <footer className="text-center py-6 text-xs text-gray-400 border-t border-[#E8E8E4]">
        NEXUS Luxury Retail &bull; 100% Guaranteed Authenticity
      </footer>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
