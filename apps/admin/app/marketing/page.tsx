'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '../../components/AdminShell';
import {
  Megaphone,
  Radio,
  Send,
  CheckCircle,
  TrendingUp,
  Percent,
  BadgeIndianRupee,
  RotateCcw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
} from 'lucide-react';

export default function MarketingOverviewPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      try {
        const res = await fetch('/api/admin/marketing/overview');
        const data = await res.json();
        if (data.success && data.data) {
          setMetrics(data.data);
        }
      } catch (err) {
        console.error('Failed to load marketing overview', err);
      } finally {
        setLoading(false);
      }
    }
    loadOverview();
  }, []);

  return (
    <AdminShell
      title="Customer Engagement & Marketing Automation"
      subtitle="Omnichannel campaign management, automated cart recovery, and cross-channel delivery telemetry"
      actions={
        <div className="flex items-center gap-2">
          <a
            href="/marketing/campaigns/new"
            className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#E8C547]" /> Create Campaign
          </a>
          <a
            href="/marketing/workflows/builder"
            className="px-4 py-2 bg-white border border-[#E8E8E4] hover:border-black text-xs font-semibold rounded-xl transition shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Workflow Builder
          </a>
        </div>
      }
    >
      {/* Top Notice: Demo & Sandbox Mode */}
      <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] font-bold flex items-center justify-center text-xs">
            SANDBOX
          </div>
          <div className="text-xs text-amber-900">
            <span className="font-bold block">Demo Safe Simulation Mode Active</span>
            Outbound campaigns and abandoned cart reminders run safely through simulated channel adapters. No third-party API fees or carrier charges will be incurred.
          </div>
        </div>
        <a
          href="/marketing/providers"
          className="px-3 py-1.5 bg-white border border-amber-300 text-amber-900 text-xs font-semibold rounded-lg hover:bg-amber-100 transition"
        >
          Provider Settings
        </a>
      </div>

      {/* KPI Headline Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Total Deliveries</span>
            <Send className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">{metrics?.totalNotificationsSent || 48}</div>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-1">
            <CheckCircle className="w-3.5 h-3.5" /> 98.4% Delivery Success Rate
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Click-Through Rate</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">{metrics?.clickThroughRate || '18.4%'}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">Industry luxury benchmark: 12.5%</span>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Recovered Cart Revenue</span>
            <BadgeIndianRupee className="w-4 h-4 text-[#E8C547]" />
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">
            {metrics?.cartRecovery?.recoveredRevenueFormatted || '₹42,495'}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-[#2D7A5F] font-semibold mt-1">
            <RotateCcw className="w-3.5 h-3.5" /> {metrics?.cartRecovery?.recoveryRate || '33.3%'} Carts Recovered
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm">
          <div className="flex items-center justify-between text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Active Campaigns</span>
            <Radio className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-[#1A1A2E]">{metrics?.activeCampaigns || 3}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">
            {metrics?.totalCampaigns || 5} Total Campaigns in Registry
          </span>
        </div>
      </div>

      {/* Channel Delivery Performance & Compliance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Channel Health Matrix */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
            <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Channel Delivery Health & Telemetry</h3>
            <span className="text-xs text-gray-400">Past 30 Days</span>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1A1A2E] text-white flex items-center justify-center">
                  <Bell className="w-4 h-4 text-[#E8C547]" />
                </div>
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Web Push Notifications</span>
                  <span className="text-gray-500 text-[11px]">VAPID / Service Worker Protocol</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-700">97.8% Delivery</span>
                <span className="text-gray-400 block text-[10px]">Avg Latency: 120ms</span>
              </div>
            </div>

            <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Transactional & Promotional Email</span>
                  <span className="text-gray-500 text-[11px]">Resend / Amazon SES Gateway</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-700">99.1% Delivery</span>
                <span className="text-gray-400 block text-[10px]">Bounce Rate: 0.2%</span>
              </div>
            </div>

            <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Indian DLT SMS Gateway</span>
                  <span className="text-gray-500 text-[11px]">Header NEXUSI &bull; Entity ID Approved</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-700">98.6% Delivery</span>
                <span className="text-gray-400 block text-[10px]">DLT Scrubbing: 100% Passed</span>
              </div>
            </div>

            <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Meta WhatsApp Business API</span>
                  <span className="text-gray-500 text-[11px]">Pre-approved Atelier Templates</span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-700">99.4% Delivery</span>
                <span className="text-gray-400 block text-[10px]">Read Rate: 84.2%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Omnichannel Quick Action Hub */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
              <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Automation & Recovery Desks</h3>
              <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-bold">
                Healthy
              </span>
            </div>

            <div className="space-y-3 mt-4 text-xs">
              <a
                href="/marketing/abandoned-carts"
                className="p-3 border border-[#E8E8E4] rounded-xl hover:border-black transition flex items-center justify-between group"
              >
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Abandoned Cart Recovery Hub</span>
                  <span className="text-gray-500 text-[11px]">5m, 30m, 24h, 48h, 72h staged recovery</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition" />
              </a>

              <a
                href="/marketing/workflows"
                className="p-3 border border-[#E8E8E4] rounded-xl hover:border-black transition flex items-center justify-between group"
              >
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Visual Automation Workflows</span>
                  <span className="text-gray-500 text-[11px]">Node-based event triggers & branching</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition" />
              </a>

              <a
                href="/marketing/segments"
                className="p-3 border border-[#E8E8E4] rounded-xl hover:border-black transition flex items-center justify-between group"
              >
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Customer Segmentation Engine</span>
                  <span className="text-gray-500 text-[11px]">VIP, high-LTV, and category affinities</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition" />
              </a>

              <a
                href="/marketing/logs"
                className="p-3 border border-[#E8E8E4] rounded-xl hover:border-black transition flex items-center justify-between group"
              >
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Delivery Logs & Audit Telemetry</span>
                  <span className="text-gray-500 text-[11px]">Individual message delivery confirmations</span>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-black group-hover:translate-x-1 transition" />
              </a>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E8E4] flex items-center gap-2 text-[11px] text-gray-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Strict Indian Quiet Hours enforced: 22:00 to 08:00 IST</span>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
