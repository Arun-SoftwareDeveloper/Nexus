'use client';

import React from 'react';
import { AlertCircle, RotateCcw, ArrowLeft } from 'lucide-react';

export default function CheckoutFailurePage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto shadow-sm">
          <AlertCircle className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-red-600">Transaction Not Completed</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A2E] mt-1">Payment Declined</h1>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">
            Your issuing bank or payment gateway declined this transaction. No funds were debited from your account.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E8E8E4] text-xs text-gray-600 text-left space-y-2">
          <p className="font-semibold text-gray-800">Common reasons for payment rejection:</p>
          <ul className="list-disc pl-4 space-y-1 text-gray-500 text-[11px]">
            <li>Insufficient balance or temporary card daily limit reached.</li>
            <li>UPI app timeout or biometric verification rejected.</li>
            <li>Bank OTP expired before submission.</li>
          </ul>
        </div>

        <div className="flex gap-3 pt-2">
          <a
            href="/checkout"
            className="flex-1 py-3.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl transition shadow-md flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4 text-[#E8C547]" />
            <span>Retry with Another Method</span>
          </a>
          <a
            href="/cart"
            className="px-5 py-3.5 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Bag</span>
          </a>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-gray-400 border-t border-[#E8E8E4]">
        Need assistance? Contact our Concierge Support at support@nexus-store.com
      </footer>
    </div>
  );
}
