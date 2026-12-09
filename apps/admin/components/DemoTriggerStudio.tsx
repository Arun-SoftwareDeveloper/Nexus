'use client';

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Send,
  Mail,
  Smartphone,
  MessageSquare,
  Bell,
  CheckCircle2,
  AlertCircle,
  Users,
  Wand2,
} from 'lucide-react';

interface DemoTemplate {
  id: string;
  name: string;
  aiScore: string;
  aiReason: string;
  channels: Array<'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH'>;
  subject: string;
  message: string;
  couponCode?: string;
}

const AI_RECOMMENDED_TEMPLATES: DemoTemplate[] = [
  {
    id: 'ai_vip_flash_drop',
    name: 'VIP Flash Drop (25% Off)',
    aiScore: '98% Match',
    aiReason: 'AI Recommended for high-converting festive & recruiter live demos',
    channels: ['EMAIL', 'SMS', 'WHATSAPP'],
    subject: 'Private Access: 25% Off NEXUS Atelier Collection',
    message:
      'Your exclusive 25% Privé privilege is now unlocked across tailored blazers, cashmere knits, and heritage footwear. Valid for the next 24 hours.',
    couponCode: 'FESTIVE25',
  },
  {
    id: 'ai_abandoned_bag',
    name: 'Abandoned Bag Recovery',
    aiScore: '95% Match',
    aiReason: 'AI Recommended for recovering high-intent checkout sessions',
    channels: ['SMS', 'EMAIL', 'PUSH'],
    subject: 'Your NEXUS Selection Is Still Reserved',
    message:
      'Items in your shopping bag are selling fast. Complete your order now with an instant 10% courtesy privilege and complimentary doorstep delivery.',
    couponCode: 'SAVE10',
  },
  {
    id: 'ai_dispatch_awb',
    name: 'Order Dispatch & Live Tracking',
    aiScore: '93% Match',
    aiReason: 'AI Recommended for real-time transactional & logistics updates',
    channels: ['WHATSAPP', 'SMS', 'EMAIL'],
    subject: 'Dispatched: Your NEXUS Order Is En Route',
    message:
      'Your order has been packed at our Bengaluru atelier and handed over to Shiprocket Express. Track your shipment live with AWB SR-8839201.',
  },
  {
    id: 'ai_welcome_prive',
    name: 'First-Order Welcome Privilege',
    aiScore: '91% Match',
    aiReason: 'AI Recommended for onboarding new shoppers & guests',
    channels: ['EMAIL', 'PUSH'],
    subject: 'Welcome to NEXUS — ₹100 Courtesy Credit Inside',
    message:
      'Thank you for joining NEXUS. Explore 20,500+ curated styles and enjoy ₹100 off your first order plus AI Virtual Try-On access.',
    couponCode: 'FIRST100',
  },
];

export function DemoTriggerStudio() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(AI_RECOMMENDED_TEMPLATES[0].id);
  const [manualEmail, setManualEmail] = useState<string>('');
  const [manualPhone, setManualPhone] = useState<string>('');
  const [recipients, setRecipients] = useState<string>('+916381873526, nexusoperations001@gmail.com');
  const [channels, setChannels] = useState<Array<'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH'>>(
    AI_RECOMMENDED_TEMPLATES[0].channels
  );
  const [subject, setSubject] = useState<string>(AI_RECOMMENDED_TEMPLATES[0].subject);
  const [message, setMessage] = useState<string>(AI_RECOMMENDED_TEMPLATES[0].message);
  const [couponCode, setCouponCode] = useState<string>(AI_RECOMMENDED_TEMPLATES[0].couponCode || '');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [sentHistory, setSentHistory] = useState<any[]>([]);

  const loadSentHistory = async () => {
    try {
      const res = await fetch('/api/admin/marketing/logs?limit=10');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setSentHistory(json.data);
        }
      }
    } catch {
      // ignore
    }
  };

  React.useEffect(() => {
    loadSentHistory();
  }, []);

  const parsedRecipients = useMemo(() => {
    const combined = [recipients, manualEmail, manualPhone].filter(Boolean).join(',');
    return Array.from(
      new Set(
        combined
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    ).map((val) => {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const isPhone = /^\+?[0-9\s\-()]{10,16}$/.test(val);
      return {
        value: val,
        kind: isEmail ? 'EMAIL' : isPhone ? 'SMS / WA' : 'CHECK FORMAT',
      };
    });
  }, [recipients, manualEmail, manualPhone]);

  const handleSelectTemplate = (tpl: DemoTemplate) => {
    setSelectedTemplateId(tpl.id);
    setChannels(tpl.channels);
    setSubject(tpl.subject);
    setMessage(tpl.message);
    setCouponCode(tpl.couponCode || '');
    setError(null);
  };

  const toggleChannel = (ch: 'EMAIL' | 'SMS' | 'WHATSAPP' | 'PUSH') => {
    setChannels((prev) =>
      prev.includes(ch) ? prev.filter((item) => item !== ch) : [...prev, ch]
    );
  };

  const handleTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (parsedRecipients.length === 0) {
      setError('Enter at least 1 email or phone number.');
      return;
    }
    if (parsedRecipients.length > 5) {
      setError('Maximum 5 comma-separated recipients allowed in Live Demo mode.');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/admin/marketing/demo-trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients,
          manualEmail,
          manualPhone,
          channels,
          templateId: selectedTemplateId,
          subject,
          message,
          couponCode: couponCode || undefined,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.error || 'Failed to dispatch demo trigger.');
      } else {
        setReceipts(json.data?.receipts || []);
        loadSentHistory();
      }
    } catch {
      setError('Network error while dispatching demo notifications.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm overflow-hidden">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#131921] via-[#1A1A2E] to-[#232F3E] text-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F3A847] text-[#131921] flex items-center justify-center shrink-0 shadow">
            <Wand2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-serif text-base font-bold text-white">
                Recruiter &amp; Live Demo Notification Trigger
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F3A847]/20 text-[#F3A847] border border-[#F3A847]/40 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> AI Recommended Templates
              </span>
            </div>
            <p className="text-xs text-gray-300 mt-1">
              Enter up to 5 comma-separated emails and/or phone numbers, pick an AI-recommended template, and trigger multi-channel delivery live.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] shrink-0">
          <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-mono">
            Mail: nexusoperations001@gmail.com
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 font-mono">
            SMS / WA: +916381873526
          </span>
        </div>
      </div>

      <form onSubmit={handleTrigger} className="p-5 sm:p-6 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1. AI Recommended Template Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#F3A847]" />
              1. Select AI-Recommended Demo Template
            </label>
            <span className="text-[11px] text-gray-400">Auto-maps channels &amp; promo code</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {AI_RECOMMENDED_TEMPLATES.map((tpl) => {
              const active = selectedTemplateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => handleSelectTemplate(tpl)}
                  className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between gap-2 ${
                    active
                      ? 'border-[#1A1A2E] bg-[#FAFAF8] ring-2 ring-[#F3A847]/50'
                      : 'border-[#E8E8E4] hover:border-gray-400 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      {tpl.aiScore}
                    </span>
                    {tpl.couponCode && (
                      <span className="text-[10px] font-mono font-bold text-[#1A1A2E] bg-gray-100 px-1.5 py-0.5 rounded">
                        {tpl.couponCode}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#1A1A2E]">{tpl.name}</div>
                    <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">{tpl.aiReason}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Comma-Separated Recipients (Max 5 Mixed) & Channel Toggles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-gray-500" />
                2. Recipients (Comma-Separated, Max 5 — Mix Email &amp; Phone)
              </label>
              <button
                type="button"
                onClick={() => setRecipients('+916381873526, nexusoperations001@gmail.com')}
                className="text-[11px] font-semibold text-[#1A1A2E] hover:underline"
              >
                Reset to My Demo Contacts
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                  Manual Recipient Email Address
                </label>
                <input
                  type="email"
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  placeholder="recruiter@company.com"
                  className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                  Manual Recipient Mobile Number (+91...)
                </label>
                <input
                  type="tel"
                  value={manualPhone}
                  onChange={(e) => setManualPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="w-full px-3 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-gray-600 block mb-1">
                Or Comma-Separated Batch (Max 5 Mixed)
              </label>
              <input
                type="text"
                value={recipients}
                onChange={(e) => setRecipients(e.target.value)}
                placeholder="e.g. +916381873526, recruiter@company.com, 9876543210"
                className="w-full px-3.5 py-2.5 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] font-mono"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {parsedRecipients.map((item, idx) => (
                <span
                  key={`${item.value}-${idx}`}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono border ${
                    item.kind === 'EMAIL'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : item.kind === 'SMS / WA'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {item.kind}: {item.value}
                </span>
              ))}
              <span
                className={`text-[10px] font-bold ml-auto ${
                  parsedRecipients.length > 5 ? 'text-red-600' : 'text-gray-400'
                }`}
              >
                {parsedRecipients.length} / 5 recipients
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] block">
              3. Target Channels
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {[
                { id: 'EMAIL' as const, label: 'Email', icon: Mail },
                { id: 'SMS' as const, label: 'SMS', icon: Smartphone },
                { id: 'WHATSAPP' as const, label: 'WhatsApp', icon: MessageSquare },
                { id: 'PUSH' as const, label: 'In-App Push', icon: Bell },
              ].map((ch) => {
                const Icon = ch.icon;
                const active = channels.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleChannel(ch.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition ${
                      active
                        ? 'bg-[#1A1A2E] text-white border-[#1A1A2E]'
                        : 'bg-[#FAFAF8] text-gray-600 border-[#E8E8E4] hover:border-gray-400'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#F3A847]' : 'text-gray-400'}`} />
                    <span>{ch.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Editable Subject, Coupon & Message */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 space-y-1.5">
            <label className="text-[11px] font-bold text-gray-600">Subject / Notification Title</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
            />
          </div>
          <div className="lg:col-span-4 space-y-1.5">
            <label className="text-[11px] font-bold text-gray-600">Promo Code (Optional)</label>
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="e.g. FESTIVE25"
              className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono focus:outline-none focus:border-[#1A1A2E]"
            />
          </div>
          <div className="lg:col-span-12 space-y-1.5">
            <label className="text-[11px] font-bold text-gray-600">Message Body</label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[11px] text-gray-500">
            Emails route to email channels; phone numbers route to SMS/WhatsApp &amp; map to registered user profiles when found.
          </span>
          <button
            type="submit"
            disabled={sending || parsedRecipients.length === 0 || parsedRecipients.length > 5}
            className="px-5 py-2.5 bg-[#F3A847] hover:bg-amber-400 disabled:opacity-50 text-[#131921] font-bold text-xs rounded-xl transition shadow-sm flex items-center gap-2"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sending ? 'Dispatching...' : 'Trigger Live Demo Dispatch'}</span>
          </button>
        </div>

        {/* 4. Live Delivery Receipts */}
        {receipts.length > 0 && (
          <div className="border-t border-[#E8E8E4] pt-4 space-y-2">
            <div className="text-xs font-bold text-[#1A1A2E] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Live Dispatch Receipts ({receipts.length})
            </div>
            <div className="overflow-x-auto rounded-xl border border-[#E8E8E4]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Recipient</th>
                    <th className="py-2.5 px-3">Mapped User</th>
                    <th className="py-2.5 px-3">Channels</th>
                    <th className="py-2.5 px-3">Sender</th>
                    <th className="py-2.5 px-3">Provider</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E8E4]">
                  {receipts.map((r, idx) => (
                    <tr key={idx} className="bg-white">
                      <td className="py-2.5 px-3 font-mono font-semibold text-[#1A1A2E]">{r.recipient}</td>
                      <td className="py-2.5 px-3 text-gray-600">{r.mappedUser || '—'}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        {(r.channelsTriggered || []).join(', ') || '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-gray-500">{r.sender || '—'}</td>
                      <td className="py-2.5 px-3 font-mono text-gray-500">{r.provider}</td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. Persisted Sent History (from MongoDB CampaignDelivery) */}
        {sentHistory.length > 0 && (
          <div className="border-t border-[#E8E8E4] pt-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1A1A2E]">
                Recent Persisted Sent History ({sentHistory.length})
              </span>
              <a href="/marketing/logs" className="text-[11px] font-semibold text-[#1A1A2E] hover:underline">
                View Full Delivery Logs →
              </a>
            </div>
            <div className="overflow-x-auto rounded-xl border border-[#E8E8E4]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">Recipient</th>
                    <th className="py-2 px-3">Channel</th>
                    <th className="py-2 px-3">Provider</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E8E4]">
                  {sentHistory.slice(0, 5).map((h: any) => (
                    <tr key={h.id} className="bg-white">
                      <td className="py-2 px-3 font-mono text-[#1A1A2E]">{h.recipientContact}</td>
                      <td className="py-2 px-3 font-mono uppercase">{h.channel}</td>
                      <td className="py-2 px-3 font-mono text-gray-500">{h.providerResponse?.provider || '—'}</td>
                      <td className="py-2 px-3 text-right font-mono uppercase">{h.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
