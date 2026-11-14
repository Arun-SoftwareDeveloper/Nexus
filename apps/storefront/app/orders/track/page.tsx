'use client';

import React, { useState } from 'react';
import { Search, Package, Truck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function PublicOrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState('NX-2026-0089');
  const [email, setEmail] = useState('priya@example.com');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, email }),
      });
      const data = await res.json();

      if (data.success && data.data) {
        setResult(data.data);
      } else {
        setError(data.error?.message || 'No order found matching these credentials.');
      }
    } catch {
      setError('Connection failure. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <a href="/products" className="text-xs font-semibold text-gray-500 hover:text-black">
            Catalog
          </a>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12 w-full space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E8C547] bg-[#1A1A2E] px-3 py-1 rounded">
            Live Logistics Radar
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Track Your Order</h1>
          <p className="text-xs text-gray-500 max-w-md mx-auto">
            Enter your order reference code (e.g. NX-2026-0089) and billing email address to inspect live transit telemetry.
          </p>
        </div>

        {/* Tracking Form */}
        <form onSubmit={handleTrack} className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Order Number</label>
              <input
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="e.g. NX-2026-0089"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono uppercase focus:outline-none focus:border-[#1A1A2E]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Billing Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. priya@example.com"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4 text-[#E8C547]" />
            <span>{loading ? 'Locating Order...' : 'Query Shipment Status'}</span>
          </button>
        </form>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tracking Result View */}
        {result && (
          <div className="bg-white p-6 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-5 animate-in fade-in duration-300">
            <div className="flex justify-between items-start pb-4 border-b border-[#E8E8E4]">
              <div>
                <span className="text-[11px] text-gray-400 block font-mono">ORDER #{result.orderNumber}</span>
                <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">
                  Status: {result.status?.toUpperCase()}
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-purple-50 text-purple-700 border border-purple-200">
                {result.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-gray-400 block mb-0.5">Destination City</span>
                <span className="font-semibold">{result.shippingAddress?.city}, {result.shippingAddress?.pinCode}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Air Waybill (AWB)</span>
                <span className="font-mono font-bold text-[#1A1A2E]">{result.awbCode || 'Pending Dispatch'}</span>
              </div>
              <div>
                <span className="text-gray-400 block mb-0.5">Courier Partner</span>
                <span className="font-semibold">{result.courierName || 'BlueDart Express'}</span>
              </div>
            </div>

            <div className="p-4 bg-[#FAFAF8] rounded-xl text-xs text-gray-600 space-y-1">
              <span className="font-semibold text-[#1A1A1A] block">Latest Logistics Checkpoint:</span>
              <p>Package packed and verified at Central Fulfillment Hub. Awaiting scheduled carrier pickup.</p>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-400 border-t border-[#E8E8E4]">
        Automated with Shiprocket Real-Time Logistics Webhook Ingestion
      </footer>
    </div>
  );
}
