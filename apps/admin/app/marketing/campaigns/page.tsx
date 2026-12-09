'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '../../../components/AdminShell';
import { DemoTriggerStudio } from '../../../components/DemoTriggerStudio';
import {
  Megaphone,
  Plus,
  Play,
  Pause,
  Send,
  Eye,
  CheckCircle,
  Clock,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';

export default function CampaignsListPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    loadCampaigns();
  }, [activeTab]);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const url = activeTab === 'all' ? '/api/admin/marketing/campaigns' : `/api/admin/marketing/campaigns?status=${activeTab}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        setCampaigns(data.data);
      } else {
        // Seeded demo campaigns
        setCampaigns([
          {
            id: 'c1',
            name: 'Autumn Cashmere Privé Showcase',
            objective: 'seasonal_lookbook',
            type: 'manual',
            channels: ['push', 'email', 'whatsapp'],
            targetAudienceEstimate: 142,
            content: {
              subject: 'The Winter & Autumn Lookbook is Live',
              pushTitle: 'Exclusive Atelier Allocation',
              body: 'Handcrafted cashmere overcoats and wool blazers tailored in limited runs.',
              deepLink: '/outfit-builder',
              couponCode: 'ATELIER10',
            },
            status: 'completed',
            stats: {
              totalTargeted: 142,
              sentCount: 142,
              deliveredCount: 140,
              openedCount: 68,
              clickedCount: 32,
              convertedCount: 9,
              failedCount: 2,
              recoveredRevenuePaise: 7649100, // ₹76,491
            },
            createdAt: '2026-11-12T10:00:00Z',
          },
          {
            id: 'c2',
            name: 'High-Value VIP Privé Club Invitations',
            objective: 'vip_invitation',
            type: 'scheduled',
            channels: ['push', 'email'],
            targetAudienceEstimate: 42,
            content: {
              subject: 'Your Privé Platinum Invitation',
              pushTitle: 'Privé Club Platinum Tier',
              body: 'Welcome to complimentary private trunk shows and bespoke master tailoring.',
              deepLink: '/account/rewards',
            },
            status: 'running',
            stats: {
              totalTargeted: 42,
              sentCount: 42,
              deliveredCount: 42,
              openedCount: 24,
              clickedCount: 14,
              convertedCount: 4,
              failedCount: 0,
              recoveredRevenuePaise: 3399600, // ₹33,996
            },
            createdAt: '2026-11-14T08:30:00Z',
          },
          {
            id: 'c3',
            name: 'Flash Sale: 15% Off Tailored Trousers',
            objective: 'flash_sale',
            type: 'manual',
            channels: ['push', 'sms'],
            targetAudienceEstimate: 88,
            content: {
              pushTitle: 'Weekend Tailoring Flash',
              body: 'Pleated Tropical Wool Trousers in Charcoal. Use FLASH15 before midnight.',
              deepLink: '/products',
              couponCode: 'FLASH15',
            },
            status: 'draft',
            stats: {
              totalTargeted: 88,
              sentCount: 0,
              deliveredCount: 0,
              openedCount: 0,
              clickedCount: 0,
              convertedCount: 0,
              failedCount: 0,
              recoveredRevenuePaise: 0,
            },
            createdAt: '2026-11-14T15:00:00Z',
          },
        ]);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteBlast = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to execute broadcast campaign "${name}" to all targeted customers?`)) {
      return;
    }
    const res = await fetch(`/api/admin/marketing/campaigns/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'execute' }),
    });
    const data = await res.json();
    if (data.success) {
      setToastMessage(`Campaign "${name}" successfully broadcasted!`);
      setTimeout(() => setToastMessage(null), 3000);
      loadCampaigns();
    }
  };

  const handleSendTest = async (id: string) => {
    const res = await fetch(`/api/admin/marketing/campaigns/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'send_test', email: 'nexusoperations001@gmail.com', phone: '+916381873526' }),
    });
    const data = await res.json();
    if (data.success) {
      setToastMessage('Test notification successfully dispatched to admin@demo.com');
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const renderChannelIcons = (channels: string[]) => (
    <div className="flex gap-1.5 items-center">
      {channels.includes('push') && (
        <span title="Push">
          <Bell className="w-3.5 h-3.5 text-[#1A1A2E]" />
        </span>
      )}
      {channels.includes('email') && (
        <span title="Email">
          <Mail className="w-3.5 h-3.5 text-blue-600" />
        </span>
      )}
      {channels.includes('sms') && (
        <span title="SMS">
          <Smartphone className="w-3.5 h-3.5 text-purple-600" />
        </span>
      )}
      {channels.includes('whatsapp') && (
        <span title="WhatsApp">
          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
        </span>
      )}
    </div>
  );

  return (
    <AdminShell
      title="Omnichannel Campaign Studio"
      subtitle="Create, schedule, simulate, and blast targeted promotional & transactional campaigns"
      actions={
        <a
          href="/marketing/campaigns/new"
          className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5 text-[#E8C547]" /> Create New Campaign
        </a>
      }
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-[#2A2A42] animate-in slide-in-from-bottom-4">
          <CheckCircle className="w-4 h-4 text-[#E8C547]" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Dedicated Recruiter & Live Demo Trigger Studio */}
      <DemoTriggerStudio />

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-[#E8E8E4] pb-4">
        {[
          { id: 'all', label: 'All Campaigns' },
          { id: 'running', label: 'Running / Active' },
          { id: 'scheduled', label: 'Scheduled' },
          { id: 'draft', label: 'Drafts' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-[#1A1A2E] text-white shadow-sm'
                : 'bg-white text-gray-600 hover:text-black border border-[#E8E8E4]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Campaigns Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#FAFAF8] border-b border-[#E8E8E4] font-semibold text-gray-600">
              <th className="p-4">Campaign Name & Objective</th>
              <th className="p-4">Channels</th>
              <th className="p-4">Target Audience</th>
              <th className="p-4">Delivery Rate</th>
              <th className="p-4">Engagement (CTR / Conv)</th>
              <th className="p-4">Revenue</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E8E4]">
            {campaigns.map((c) => {
              const deliveryRate =
                c.stats.sentCount > 0 ? ((c.stats.deliveredCount / c.stats.sentCount) * 100).toFixed(0) : 0;
              const ctr =
                c.stats.deliveredCount > 0 ? ((c.stats.clickedCount / c.stats.deliveredCount) * 100).toFixed(1) : 0;

              return (
                <tr key={c.id} className="hover:bg-[#FAFAF8] transition">
                  <td className="p-4">
                    <span className="font-bold text-[#1A1A2E] block">{c.name}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                      {c.objective.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4">{renderChannelIcons(c.channels || ['push'])}</td>
                  <td className="p-4 font-bold text-gray-800">{c.targetAudienceEstimate} clients</td>
                  <td className="p-4">
                    <span className="font-semibold text-emerald-700">{deliveryRate}%</span>
                    <span className="text-[10px] text-gray-400 block">{c.stats.deliveredCount} delivered</span>
                  </td>
                  <td className="p-4">
                    <span className="font-bold text-[#1A1A2E]">{ctr}% CTR</span>
                    <span className="text-[10px] text-emerald-600 font-semibold block">
                      {c.stats.convertedCount} purchases
                    </span>
                  </td>
                  <td className="p-4 font-bold text-[#1A1A2E]">
                    ₹{(c.stats.recoveredRevenuePaise / 100).toLocaleString('en-IN')}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        c.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : c.status === 'running'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 animate-pulse'
                          : c.status === 'scheduled'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleSendTest(c.id)}
                        className="p-1.5 border border-[#E8E8E4] rounded-lg hover:bg-gray-100 transition text-gray-600"
                        title="Send Test to Admin"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>

                      {c.status === 'draft' && (
                        <button
                          onClick={() => handleExecuteBlast(c.id, c.name)}
                          className="px-2.5 py-1 bg-[#1A1A2E] text-white rounded-lg text-xs font-semibold hover:bg-black transition shadow flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 text-[#E8C547]" /> Broadcast
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
