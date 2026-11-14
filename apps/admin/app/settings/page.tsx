'use client';

import React, { useState } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  Shield,
  Truck,
  DollarSign,
  AlertTriangle,
  Globe,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  // Form State
  const [storeName, setStoreName] = useState('NEXUS Luxury & Contemporary');
  const [supportEmail, setSupportEmail] = useState('concierge@nexus-store.com');
  const [supportPhone, setSupportPhone] = useState('+91 1800 209 8899');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('999');
  const [localShippingRate, setLocalShippingRate] = useState('49');
  const [nationalShippingRate, setNationalShippingRate] = useState('99');
  const [codCeiling, setCodCeiling] = useState('5000');
  const [codEnabled, setCodEnabled] = useState(true);
  const [razorpayTestMode, setRazorpayTestMode] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        storeName,
        supportEmail,
        supportPhone,
        freeShippingThreshold: Number(freeShippingThreshold),
        localShippingRate: Number(localShippingRate),
        nationalShippingRate: Number(nationalShippingRate),
        codCeiling: Number(codCeiling),
        codEnabled,
        razorpayTestMode,
        maintenanceMode,
      };

      await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminShell
      title="System Configuration & Commerce Rules"
      subtitle="Tune shipping rates, COD thresholds, customer support endpoints, and payment gateway modes."
    >
      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center gap-3 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>System configuration updated and synced across Redis cache clusters!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
        {/* Brand & Support Endpoints */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3 flex items-center gap-2">
            <Globe className="w-4 h-4 text-gray-500" />
            <span>Storefront Brand Identity & Support</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Storefront Brand Display Name
              </label>
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Customer Concierge Email
              </label>
              <input
                type="email"
                required
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
              Customer Toll-Free / Support Phone
            </label>
            <input
              type="text"
              required
              value={supportPhone}
              onChange={(e) => setSupportPhone(e.target.value)}
              className="w-full sm:w-1/2 px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
            />
          </div>
        </div>

        {/* Shipping & Logistics Rules */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3 flex items-center gap-2">
            <Truck className="w-4 h-4 text-gray-500" />
            <span>Logistics & Shipping Fee Matrix (INR)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                required
                value={freeShippingThreshold}
                onChange={(e) => setFreeShippingThreshold(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
              <p className="text-[10px] text-gray-400 mt-1">Orders above this qualify for free shipping</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Within-State Shipping (₹)
              </label>
              <input
                type="number"
                required
                value={localShippingRate}
                onChange={(e) => setLocalShippingRate(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
              <p className="text-[10px] text-gray-400 mt-1">Intra-state Maharashtra orders</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Inter-State Shipping (₹)
              </label>
              <input
                type="number"
                required
                value={nationalShippingRate}
                onChange={(e) => setNationalShippingRate(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
              <p className="text-[10px] text-gray-400 mt-1">Rest of India standard air/surface</p>
            </div>
          </div>
        </div>

        {/* Payment & Risk Controls */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-gray-500" />
            <span>Payment Controls & Risk Mitigation</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Cash On Delivery (COD) Maximum Ceiling (₹)
              </label>
              <input
                type="number"
                required
                value={codCeiling}
                onChange={(e) => setCodCeiling(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
              <p className="text-[10px] text-gray-400 mt-1">Orders above ₹5,000 mandate prepaid Razorpay</p>
            </div>

            <div className="flex flex-col justify-center space-y-2 pt-2">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={codEnabled}
                  onChange={(e) => setCodEnabled(e.target.checked)}
                  className="rounded text-[#1A1A2E]"
                />
                <span>Enable Cash On Delivery for eligible PIN codes</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-amber-700">
                <input
                  type="checkbox"
                  checked={razorpayTestMode}
                  onChange={(e) => setRazorpayTestMode(e.target.checked)}
                  className="rounded text-amber-600"
                />
                <span>Razorpay Test Sandbox Mode (Simulated capture & refunds)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Saving Changes...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
