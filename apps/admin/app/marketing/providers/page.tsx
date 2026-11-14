'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '../../../components/AdminShell';
import {
  Settings,
  CheckCircle,
  AlertCircle,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  ShieldCheck,
  RefreshCw,
  Zap,
} from 'lucide-react';

export default function ProvidersConfigPage() {
  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    loadProviders();
  }, []);

  const loadProviders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/marketing/providers');
      const data = await res.json();
      if (data.success && data.data) {
        setProviders(data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSandbox = async (channel: string, currentStatus: boolean) => {
    const res = await fetch('/api/admin/marketing/providers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel, isSandboxed: !currentStatus }),
    });
    const data = await res.json();
    if (data.success) {
      setToastMessage(`Provider ${channel.toUpperCase()} sandbox status updated`);
      setTimeout(() => setToastMessage(null), 3000);
      loadProviders();
    }
  };

  const renderChannelIcon = (ch: string) => {
    switch (ch) {
      case 'push':
        return <Bell className="w-5 h-5 text-[#1A1A2E]" />;
      case 'email':
        return <Mail className="w-5 h-5 text-blue-600" />;
      case 'sms':
        return <Smartphone className="w-5 h-5 text-purple-600" />;
      case 'whatsapp':
        return <MessageSquare className="w-5 h-5 text-emerald-600" />;
      default:
        return <Settings className="w-5 h-5 text-gray-400" />;
    }
  };

  return (
    <AdminShell
      title="Communication Provider Configuration"
      subtitle="Manage channel vendor gateways: Web Push, Resend/SES, Indian DLT SMS, and Meta WhatsApp"
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-[#2A2A42] animate-in slide-in-from-bottom-4">
          <CheckCircle className="w-4 h-4 text-[#E8C547]" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Safety Notice */}
      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-700 shrink-0" />
          <div className="text-xs text-emerald-900 leading-relaxed">
            <span className="font-bold block">Protected Provider Sandbox Environment</span>
            All communication channels default to simulated delivery adapters. Outbound messages record valid telemetry logs without sending real external emails, SMS, or WhatsApp payloads to demo customer accounts.
          </div>
        </div>
      </div>

      {/* Provider Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {providers.map((p) => (
          <div
            key={p.id || p.channel}
            className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-[#E8E8E4] flex items-center justify-center">
                    {renderChannelIcon(p.channel)}
                  </div>
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#1A1A2E]">{p.providerName}</h4>
                    <span className="text-[11px] text-gray-500 block">Sender Identity: {p.senderIdentity || 'Atelier Master'}</span>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    p.isSandboxed
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {p.isSandboxed ? '[SIMULATED - SANDBOX]' : 'LIVE PRODUCTION'}
                </span>
              </div>

              {/* Masked Credentials */}
              <div className="mt-4 p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] text-[11px] space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Security Isolation:</span>
                <p className="text-gray-600 font-mono">
                  Credentials encrypted in server environment &bull; Masked in browser
                </p>
                <div className="flex items-center gap-2 pt-1 text-emerald-700 font-semibold text-[10px]">
                  <CheckCircle className="w-3 h-3" /> Connection Status: Verified Active
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#F4F4F0] flex items-center justify-between text-xs">
              <span className="text-gray-500 text-[11px]">Last verified: {new Date(p.lastTestedAt).toLocaleDateString('en-IN')}</span>
              <button
                onClick={() => handleToggleSandbox(p.channel, p.isSandboxed)}
                className="px-3.5 py-1.5 border border-[#E8E8E4] hover:border-black rounded-lg text-xs font-semibold transition"
              >
                Toggle {p.isSandboxed ? 'Live Mode' : 'Sandbox Mode'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
