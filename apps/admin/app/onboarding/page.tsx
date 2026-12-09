'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Sparkles,
  Play,
  Zap,
  Mail,
  MessageSquare,
  Smartphone,
  Bell,
  Settings,
  BarChart3,
  Search,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Send,
  Eye,
  Sliders,
  ShieldCheck,
  Check,
  X,
  ExternalLink,
  Layers,
  Clock,
  Filter,
} from 'lucide-react';

export default function AdminOnboardingPage() {
  const [activeTab, setActiveTab] = useState<'VIDEOS' | 'TRIGGERS' | 'CHANNELS' | 'PREFERENCES' | 'ANALYTICS'>('VIDEOS');
  const [loading, setLoading] = useState(true);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Data States
  const [tutorials, setTutorials] = useState<any[]>([]);
  const [triggers, setTriggers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [commLogs, setCommLogs] = useState<any[]>([]);
  const [preferences, setPreferences] = useState<any>(null);

  // Modals
  const [showAddVideoModal, setShowAddVideoModal] = useState(false);
  const [showManualSendModal, setShowManualSendModal] = useState(false);
  const [showEditTriggerModal, setShowEditTriggerModal] = useState<any | null>(null);

  // New Video Form
  const [newVideo, setNewVideo] = useState({
    title: '',
    description: '',
    audience: 'CUSTOMER',
    module: 'STOREFRONT',
    videoUrl: '',
    durationSeconds: 120,
    tags: '',
  });

  // Manual Send Form
  const [manualSendForm, setManualSendForm] = useState({
    recipientEmail: '',
    recipientName: '',
    channel: 'EMAIL',
    subject: '',
    body: '',
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'VIDEOS') {
        const res = await fetch('/api/admin/onboarding/tutorials');
        const data = await res.json();
        if (data.tutorials) setTutorials(data.tutorials);
      } else if (activeTab === 'TRIGGERS') {
        const res = await fetch('/api/admin/onboarding/triggers');
        const data = await res.json();
        if (data.triggers) setTriggers(data.triggers);
      } else if (activeTab === 'ANALYTICS') {
        const res = await fetch('/api/admin/onboarding/analytics');
        const data = await res.json();
        if (data.analytics) setAnalytics(data.analytics);
      } else if (activeTab === 'CHANNELS') {
        const [trigRes, logRes] = await Promise.all([
          fetch('/api/admin/onboarding/triggers'),
          fetch('/api/admin/onboarding/communication-logs?limit=25'),
        ]);
        const trigData = await trigRes.json();
        const logData = await logRes.json();
        if (trigData.triggers) setTriggers(trigData.triggers);
        if (logData.logs) setCommLogs(logData.logs);
      } else if (activeTab === 'PREFERENCES') {
        const res = await fetch('/api/admin/onboarding/preferences');
        const data = await res.json();
        if (data.preference) setPreferences(data.preference);
      }
    } catch (err: any) {
      console.warn('Error fetching onboarding data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/onboarding/tutorials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newVideo,
          tags: newVideo.tags.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusToast('Tutorial video successfully added to catalogue!');
        setShowAddVideoModal(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to save video');
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm('Are you sure you want to remove this tutorial video?')) return;
    try {
      await fetch(`/api/admin/onboarding/tutorials?id=${id}`, { method: 'DELETE' });
      setStatusToast('Tutorial video removed.');
      fetchData();
    } catch (err: any) {
      alert('Delete failed');
    }
  };

  const handleSaveTrigger = async (triggerData: any) => {
    try {
      const res = await fetch('/api/admin/onboarding/triggers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(triggerData),
      });
      const data = await res.json();
      if (data.success) {
        setStatusToast('Trigger configuration updated.');
        setShowEditTriggerModal(null);
        fetchData();
      }
    } catch (err: any) {
      alert('Update failed');
    }
  };

  const handleManualSend = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/onboarding/manual-send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manualSendForm),
      });
      const data = await res.json();
      if (data.success) {
        setStatusToast(`Onboarding message successfully sent to ${manualSendForm.recipientEmail}!`);
        setShowManualSendModal(false);
        setManualSendForm({ recipientEmail: '', recipientName: '', channel: 'EMAIL', subject: '', body: '' });
      }
    } catch (err: any) {
      alert(err.message || 'Dispatch failed');
    }
  };

  return (
    <AdminShell
      title="Product Walkthrough, Client Onboarding & Admin Automation"
      subtitle="Configure guided tours, tutorial videos, event-driven triggers, multi-channel communication (Email/WhatsApp/SMS), and consent preferences."
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowManualSendModal(true)}
            className="px-3.5 py-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-[#1A1A2E] text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 transition"
          >
            <Send className="w-4 h-4 text-[#E8C547]" />
            <span>Manual Send Tutorial</span>
          </button>
          {activeTab === 'VIDEOS' && (
            <button
              onClick={() => setShowAddVideoModal(true)}
              className="px-3.5 py-2 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Tutorial Video</span>
            </button>
          )}
        </div>
      }
    >
      {/* Toast Alert */}
      {statusToast && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusToast}</span>
          </div>
          <button onClick={() => setStatusToast(null)} className="text-gray-400 hover:text-black">✕</button>
        </div>
      )}

      {/* 5 Tab Navigation */}
      <div className="flex border-b border-gray-200 mb-6 gap-2 overflow-x-auto pb-1">
        {[
          { key: 'VIDEOS', label: '1. Tutorial & Video Management', icon: Play },
          { key: 'TRIGGERS', label: '2. Trigger Point Configuration', icon: Zap },
          { key: 'CHANNELS', label: '3. Multi-Channel Communication', icon: MessageSquare },
          { key: 'PREFERENCES', label: '4. Preference & Consent Settings', icon: Settings },
          { key: 'ANALYTICS', label: '5. Dashboard & Analytics', icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-3 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap border ${
                activeTab === tab.key
                  ? 'bg-[#1A1A2E] text-[#E8C547] border-[#1A1A2E] shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-black'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: TUTORIAL VIDEO MANAGEMENT                         */}
      {/* ======================================================== */}
      {activeTab === 'VIDEOS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tutorials.map((tut) => (
              <div
                key={tut._id}
                className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-black flex items-center justify-center group">
                    {tut.thumbnailUrl ? (
                      <img src={tut.thumbnailUrl} alt={tut.title} className="w-full h-full object-cover opacity-80" />
                    ) : (
                      <div className="w-full h-full bg-slate-900" />
                    )}
                    <a
                      href={tut.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute w-12 h-12 rounded-full bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center shadow-lg group-hover:scale-110 transition"
                    >
                      <Play className="w-5 h-5 fill-[#1A1A2E] ml-0.5" />
                    </a>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/80 rounded text-[10px] font-mono font-bold text-white">
                      {Math.floor(tut.durationSeconds / 60)}:{Math.floor(tut.durationSeconds % 60).toString().padStart(2, '0')}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                        {tut.audience}
                      </span>
                      <span className="text-gray-400 font-mono uppercase">{tut.module}</span>
                    </div>

                    <h4 className="font-serif text-sm font-bold text-[#1A1A2E] leading-snug">
                      {tut.title}
                    </h4>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {tut.description}
                    </p>

                    <div className="pt-2 flex items-center justify-between text-xs text-gray-500 border-t border-gray-100">
                      <span className="flex items-center gap-1 font-mono text-[11px]">
                        <Eye className="w-3.5 h-3.5" />
                        <span>{tut.viewCount || 0} views</span>
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {tut.completionCount || 0} completed
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3 bg-gray-50 border-t border-[#E8E8E4] flex items-center justify-between">
                  <a
                    href={tut.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#1A1A2E] font-bold hover:underline flex items-center gap-1"
                  >
                    <span>Preview Video</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => handleDeleteVideo(tut._id)}
                    className="text-xs text-red-600 hover:text-red-800 font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: TRIGGER POINT CONFIGURATION                        */}
      {/* ======================================================== */}
      {activeTab === 'TRIGGERS' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-base font-bold text-[#1A1A2E]">
                  Configured Automated Trigger Rules (10 Trigger Points)
                </h3>
                <p className="text-xs text-gray-500">
                  Automate tutorials and guides triggered by real-time customer and staff lifecycle events.
                </p>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              {triggers.map((t) => (
                <div key={t._id} className="p-6 hover:bg-gray-50/50 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#1A1A2E] text-[#E8C547]">
                        {t.event}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        t.channel === 'EMAIL' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                        t.channel === 'WHATSAPP' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                        t.channel === 'SMS' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                        'bg-purple-50 text-purple-800 border-purple-200'
                      }`}>
                        {t.channel}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        Delay: {t.delayMinutes}m &bull; Retries: {t.retryLimit}
                      </span>
                    </div>

                    <h4 className="font-bold text-sm text-[#1A1A2E]">{t.name}</h4>
                    <p className="text-xs text-gray-600">{t.description}</p>
                    <p className="text-[11px] font-mono text-gray-400 truncate">
                      Subject: {t.templateSubject}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs">
                      <span className="font-mono font-bold text-gray-700 block">{t.executionCount || 0} executed</span>
                      <span className="text-emerald-700 text-[10px]">{t.successCount || 0} succeeded</span>
                    </div>

                    <button
                      onClick={() => setShowEditTriggerModal(t)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-[#1A1A2E] hover:text-[#E8C547] text-gray-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Rule</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: MULTI-CHANNEL COMMUNICATION & LOGS                */}
      {/* ======================================================== */}
      {activeTab === 'CHANNELS' && (
        <div className="space-y-6">
          {/* Provider Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { name: 'Email (SMTP / SendGrid)', status: 'ACTIVE', count: '100% SLA', icon: Mail, color: 'text-blue-600 bg-blue-50' },
              { name: 'WhatsApp Business API', status: 'ACTIVE', count: 'Meta Cloud API', icon: MessageSquare, color: 'text-emerald-600 bg-emerald-50' },
              { name: 'Twilio SMS Gateway', status: 'ACTIVE', count: 'Fast2SMS Ready', icon: Smartphone, color: 'text-amber-600 bg-amber-50' },
              { name: 'In-App & Push Alerts', status: 'ACTIVE', count: 'Real-time WebSocket', icon: Bell, color: 'text-purple-600 bg-purple-50' },
            ].map((prov, i) => {
              const Icon = prov.icon;
              return (
                <div key={i} className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${prov.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {prov.status}
                    </span>
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-[#1A1A2E]">{prov.name}</h5>
                    <span className="text-[10px] text-gray-400">{prov.count}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recent Communication Logs */}
          <div className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h4 className="font-serif text-sm font-bold text-[#1A1A2E]">
                Recent Onboarding Communication Logs & Delivery Audits
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFAF8] text-gray-500 font-bold border-b border-gray-200">
                  <tr>
                    <th className="p-3.5">Trigger Event</th>
                    <th className="p-3.5">Channel</th>
                    <th className="p-3.5">Recipient</th>
                    <th className="p-3.5">Subject / Template</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {commLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50 transition">
                      <td className="p-3.5 font-bold text-[#1A1A2E]">{log.triggerEvent}</td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-gray-100">
                          {log.channel}
                        </span>
                      </td>
                      <td className="p-3.5 font-mono text-gray-600">
                        {log.recipientEmail || log.recipientPhone || log.recipientName}
                      </td>
                      <td className="p-3.5 max-w-xs truncate text-gray-500">{log.subject}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.status === 'DELIVERED' || log.status === 'READ' ? 'bg-emerald-100 text-emerald-800' :
                          log.status === 'SKIPPED_OPT_OUT' ? 'bg-amber-100 text-amber-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-gray-400 font-mono text-[11px]">
                        {new Date(log.sentAt || log.createdAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: PREFERENCES & CONSENT GOVERNANCE                   */}
      {/* ======================================================== */}
      {activeTab === 'PREFERENCES' && (
        <div className="bg-white rounded-3xl border border-[#E8E8E4] p-6 sm:p-8 space-y-6 shadow-sm max-w-3xl">
          <div className="border-b border-gray-100 pb-4">
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">
              Platform Onboarding & Legal Consent Governance
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Admin configuration cannot legally override a customer's verified opt-out or consent revocation.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Default Onboarding Channel</label>
                <select
                  value={preferences?.defaultChannel || 'EMAIL'}
                  onChange={(e) => setPreferences({ ...preferences, defaultChannel: e.target.value })}
                  className="w-full p-2.5 border rounded-xl bg-gray-50 text-xs"
                >
                  <option value="EMAIL">Email (Verified Address)</option>
                  <option value="WHATSAPP">WhatsApp Business API</option>
                  <option value="SMS">SMS Text Message</option>
                  <option value="IN_APP">In-App Notification</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Notification Cooldown (Hours)</label>
                <input
                  type="number"
                  value={preferences?.frequencyLimitHours || 24}
                  onChange={(e) => setPreferences({ ...preferences, frequencyLimitHours: Number(e.target.value) })}
                  className="w-full p-2.5 border rounded-xl bg-gray-50 text-xs font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700">
                <input
                  type="checkbox"
                  checked={preferences?.allowAutomatedFollowups !== false}
                  onChange={(e) => setPreferences({ ...preferences, allowAutomatedFollowups: e.target.checked })}
                  className="rounded text-[#1A1A2E]"
                />
                <span>Allow Automated Onboarding Followups (e.g. Inactive Customer Guides)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-700">
                <input
                  type="checkbox"
                  checked={preferences?.walkthroughAutoStart !== false}
                  onChange={(e) => setPreferences({ ...preferences, walkthroughAutoStart: e.target.checked })}
                  className="rounded text-[#1A1A2E]"
                />
                <span>Auto-prompt 10-step Walkthrough on First Customer Login</span>
              </label>
            </div>

            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-800" />
                <span>GDPR & Telecom Consent Policy</span>
              </span>
              <p className="text-[11px] leading-relaxed">
                If a customer unchecks WhatsApp or Email marketing consent in their profile, our automated trigger engine
                automatically tags messages as <code>SKIPPED_OPT_OUT</code> and does not deliver promotional guides.
              </p>
            </div>

            <button
              onClick={async () => {
                await fetch('/api/admin/onboarding/preferences', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(preferences),
                });
                setStatusToast('Platform onboarding preferences saved.');
              }}
              className="py-3 px-6 bg-[#1A1A2E] text-[#E8C547] font-bold rounded-xl text-xs hover:bg-black transition shadow"
            >
              Save Platform Preferences
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: DASHBOARD & ANALYTICS                             */}
      {/* ======================================================== */}
      {activeTab === 'ANALYTICS' && analytics && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 bg-white rounded-3xl border border-[#E8E8E4] shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Messages Sent</span>
              <h3 className="font-serif text-2xl font-black text-[#1A1A2E]">{analytics.totalMessagesSent}</h3>
              <span className="text-[11px] text-emerald-700 font-semibold">{analytics.deliveryStatusBreakdown.delivered} delivered successfully</span>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-[#E8E8E4] shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Tour Completion Rate</span>
              <h3 className="font-serif text-2xl font-black text-[#1A1A2E]">{analytics.tourMetrics.completionRatePercent}%</h3>
              <span className="text-[11px] text-gray-500 font-semibold">Avg step reached: {analytics.tourMetrics.avgStepReached}/10</span>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-[#E8E8E4] shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Tutorial Video Views</span>
              <h3 className="font-serif text-2xl font-black text-[#1A1A2E]">{analytics.videoTutorialMetrics.totalViews}</h3>
              <span className="text-[11px] text-blue-700 font-semibold">{analytics.videoTutorialMetrics.avgCompletionRatePercent}% video completion rate</span>
            </div>

            <div className="p-5 bg-white rounded-3xl border border-[#E8E8E4] shadow-sm space-y-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Opt-Out Protection</span>
              <h3 className="font-serif text-2xl font-black text-amber-600">{analytics.deliveryStatusBreakdown.skippedOptOut}</h3>
              <span className="text-[11px] text-amber-800 font-semibold">Honored consent skips</span>
            </div>
          </div>

          {/* Trigger Performance Table */}
          <div className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100">
              <h4 className="font-serif text-sm font-bold text-[#1A1A2E]">
                Trigger Automation Rule Performance
              </h4>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAFAF8] text-gray-500 font-bold border-b border-gray-200">
                  <tr>
                    <th className="p-3.5">Trigger Name</th>
                    <th className="p-3.5">Event</th>
                    <th className="p-3.5">Channel</th>
                    <th className="p-3.5">Total Executed</th>
                    <th className="p-3.5">Succeeded</th>
                    <th className="p-3.5">Failed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {analytics.triggerPerformance.map((tp: any, idx: number) => (
                    <tr key={idx} className="hover:bg-gray-50 transition">
                      <td className="p-3.5 font-bold text-[#1A1A2E]">{tp.name}</td>
                      <td className="p-3.5 font-mono text-gray-500">{tp.event}</td>
                      <td className="p-3.5 font-bold">{tp.channel}</td>
                      <td className="p-3.5 font-mono font-bold">{tp.executionCount}</td>
                      <td className="p-3.5 text-emerald-700 font-bold">{tp.successCount}</td>
                      <td className="p-3.5 text-red-600 font-bold">{tp.failureCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: ADD TUTORIAL VIDEO                              */}
      {/* ======================================================== */}
      {showAddVideoModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateVideo}
            className="bg-white rounded-3xl border border-[#E8E8E4] p-6 shadow-2xl w-full max-w-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Add Tutorial Video Walkthrough</h3>
              <button type="button" onClick={() => setShowAddVideoModal(false)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Tutorial Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Customer Virtual Try-On Guide"
                  value={newVideo.title}
                  onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Video Stream URL</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. /videos/customer-walkthrough.webm or https://..."
                  value={newVideo.videoUrl}
                  onChange={(e) => setNewVideo({ ...newVideo, videoUrl: e.target.value })}
                  className="w-full p-2.5 border rounded-xl font-mono text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Audience</label>
                  <select
                    value={newVideo.audience}
                    onChange={(e) => setNewVideo({ ...newVideo, audience: e.target.value as any })}
                    className="w-full p-2.5 border rounded-xl"
                  >
                    <option value="CUSTOMER">Customer</option>
                    <option value="CLIENT_ADMIN">Client Admin</option>
                    <option value="STAFF">Staff / Fulfillment</option>
                    <option value="ALL">All Audiences</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Application Module</label>
                  <select
                    value={newVideo.module}
                    onChange={(e) => setNewVideo({ ...newVideo, module: e.target.value as any })}
                    className="w-full p-2.5 border rounded-xl"
                  >
                    <option value="STOREFRONT">Storefront</option>
                    <option value="TRY_ON">Virtual Try-On</option>
                    <option value="CART_CHECKOUT">Cart & Checkout</option>
                    <option value="ADMIN_CONSOLE">Admin Operations</option>
                    <option value="SELLER_CENTRAL">Seller Central</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={newVideo.description}
                  onChange={(e) => setNewVideo({ ...newVideo, description: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Tags (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="tutorial, try-on, checkout"
                  value={newVideo.tags}
                  onChange={(e) => setNewVideo({ ...newVideo, tags: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setShowAddVideoModal(false)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#1A1A2E] text-[#E8C547] rounded-xl text-xs font-bold hover:bg-black"
              >
                Save Tutorial
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: MANUAL SEND TUTORIAL                            */}
      {/* ======================================================== */}
      {showManualSendModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleManualSend}
            className="bg-white rounded-3xl border border-[#E8E8E4] p-6 shadow-2xl w-full max-w-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Manual Dispatch Tutorial Message</h3>
              <button type="button" onClick={() => setShowManualSendModal(false)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Recipient Email</label>
                <input
                  type="email"
                  required
                  placeholder="customer@demo.com"
                  value={manualSendForm.recipientEmail}
                  onChange={(e) => setManualSendForm({ ...manualSendForm, recipientEmail: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Recipient Name</label>
                  <input
                    type="text"
                    placeholder="Arun Ramasamy"
                    value={manualSendForm.recipientName}
                    onChange={(e) => setManualSendForm({ ...manualSendForm, recipientName: e.target.value })}
                    className="w-full p-2.5 border rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Channel</label>
                  <select
                    value={manualSendForm.channel}
                    onChange={(e) => setManualSendForm({ ...manualSendForm, channel: e.target.value })}
                    className="w-full p-2.5 border rounded-xl"
                  >
                    <option value="EMAIL">Email</option>
                    <option value="WHATSAPP">WhatsApp Business</option>
                    <option value="SMS">SMS Text</option>
                    <option value="IN_APP">In-App Notification</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="Nexus Quick-Start Tutorial Guide"
                  value={manualSendForm.subject}
                  onChange={(e) => setManualSendForm({ ...manualSendForm, subject: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Message Body</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Hello, here is your tutorial link: https://nexus.ecommerce/help"
                  value={manualSendForm.body}
                  onChange={(e) => setManualSendForm({ ...manualSendForm, body: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setShowManualSendModal(false)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#1A1A2E] text-[#E8C547] rounded-xl text-xs font-bold hover:bg-black"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: EDIT TRIGGER RULE                               */}
      {/* ======================================================== */}
      {showEditTriggerModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveTrigger(showEditTriggerModal);
            }}
            className="bg-white rounded-3xl border border-[#E8E8E4] p-6 shadow-2xl w-full max-w-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Edit Trigger Point Rule</h3>
              <button type="button" onClick={() => setShowEditTriggerModal(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Trigger Name</label>
                <input
                  type="text"
                  required
                  value={showEditTriggerModal.name}
                  onChange={(e) => setShowEditTriggerModal({ ...showEditTriggerModal, name: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Channel</label>
                  <select
                    value={showEditTriggerModal.channel}
                    onChange={(e) => setShowEditTriggerModal({ ...showEditTriggerModal, channel: e.target.value })}
                    className="w-full p-2.5 border rounded-xl"
                  >
                    <option value="EMAIL">Email</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="SMS">SMS</option>
                    <option value="IN_APP">In-App</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Delay (Minutes)</label>
                  <input
                    type="number"
                    value={showEditTriggerModal.delayMinutes}
                    onChange={(e) => setShowEditTriggerModal({ ...showEditTriggerModal, delayMinutes: Number(e.target.value) })}
                    className="w-full p-2.5 border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Template Subject</label>
                <input
                  type="text"
                  required
                  value={showEditTriggerModal.templateSubject}
                  onChange={(e) => setShowEditTriggerModal({ ...showEditTriggerModal, templateSubject: e.target.value })}
                  className="w-full p-2.5 border rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Template Body (Supports {'{{customer_name}}'}, {'{{tutorial_url}}'})</label>
                <textarea
                  required
                  rows={4}
                  value={showEditTriggerModal.templateBody}
                  onChange={(e) => setShowEditTriggerModal({ ...showEditTriggerModal, templateBody: e.target.value })}
                  className="w-full p-2.5 border rounded-xl font-mono text-[11px]"
                />
              </div>

              <label className="flex items-center gap-2 font-bold cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={showEditTriggerModal.isActive}
                  onChange={(e) => setShowEditTriggerModal({ ...showEditTriggerModal, isActive: e.target.checked })}
                  className="rounded text-[#1A1A2E]"
                />
                <span>Rule is Active & Enabled</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => setShowEditTriggerModal(null)}
                className="px-4 py-2 border rounded-xl text-xs font-bold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#1A1A2E] text-[#E8C547] rounded-xl text-xs font-bold hover:bg-black"
              >
                Save Trigger
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
