'use client';

import React, { useState } from 'react';
import { AdminShell } from '../../../../components/AdminShell';
import {
  Megaphone,
  ArrowLeft,
  Sparkles,
  Send,
  Eye,
  Check,
  ShieldCheck,
  AlertCircle,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
} from 'lucide-react';

export default function CreateCampaignPage() {
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('cart_recovery');
  const [channels, setChannels] = useState<string[]>(['push', 'email']);
  const [targetSegment, setTargetSegment] = useState('all_customers');
  const [audienceEstimate, setAudienceEstimate] = useState(142);
  const [subject, setSubject] = useState('Your curated pieces are waiting in your shopping bag');
  const [pushTitle, setPushTitle] = useState('Still thinking about it?');
  const [body, setBody] = useState(
    'Hi {{customer_name}}, your tailored items are waiting in your bag! Use code {{coupon_code}} for 10% complimentary atelier savings.'
  );
  const [couponCode, setCouponCode] = useState('ATELIER10');
  const [deepLink, setDeepLink] = useState('/cart');
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toggleChannel = (ch: string) => {
    setChannels((prev) => (prev.includes(ch) ? prev.filter((c) => c !== ch) : [...prev, ch]));
  };

  const previewRendered = body
    .replace('{{customer_name}}', 'Vikramaditya S.')
    .replace('{{coupon_code}}', couponCode || 'ATELIER10');

  const handleSaveDraft = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/marketing/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          objective,
          channels,
          targetAudienceEstimate: audienceEstimate,
          content: {
            subject,
            pushTitle,
            body,
            couponCode,
            deepLink,
          },
          status: 'draft',
        }),
      });
      const data = await res.json();
      if (data.success) {
        window.location.href = '/marketing/campaigns';
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBroadcast = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/marketing/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          objective,
          channels,
          targetAudienceEstimate: audienceEstimate,
          content: {
            subject,
            pushTitle,
            body,
            couponCode,
            deepLink,
          },
          status: 'running',
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Trigger execution
        await fetch(`/api/admin/marketing/campaigns/${data.data.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'execute' }),
        });
        window.location.href = '/marketing/campaigns';
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      title="Create New Omnichannel Campaign"
      subtitle="Design personalized campaigns, select target segments, and preview cross-channel templates"
      actions={
        <a
          href="/marketing/campaigns"
          className="p-2 border border-[#E8E8E4] rounded-xl hover:bg-gray-100 transition text-[#1A1A2E]"
        >
          <ArrowLeft className="w-4 h-4" />
        </a>
      }
    >
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-[#2A2A42] animate-in slide-in-from-bottom-4">
          <Check className="w-4 h-4 text-[#E8C547]" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm space-y-6">
          <div className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Campaign Title *</label>
              <input
                type="text"
                placeholder="e.g. Winter Cashmere Trunk Show Invitation"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] text-xs font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Campaign Objective</label>
                <select
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl bg-white focus:outline-none"
                >
                  <option value="cart_recovery">Abandoned Cart Recovery</option>
                  <option value="seasonal_lookbook">Seasonal Lookbook / New Arrival</option>
                  <option value="vip_invitation">VIP Privé Club Invitation</option>
                  <option value="flash_sale">Flash Sale & Limited Offers</option>
                  <option value="re_engagement">Inactive Customer Re-engagement</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Target Customer Segment</label>
                <select
                  value={targetSegment}
                  onChange={(e) => {
                    setTargetSegment(e.target.value);
                    if (e.target.value === 'vip') setAudienceEstimate(42);
                    else if (e.target.value === 'cart_abandoners') setAudienceEstimate(28);
                    else setAudienceEstimate(142);
                  }}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl bg-white focus:outline-none"
                >
                  <option value="all_customers">All Consented Customers ({audienceEstimate} reach)</option>
                  <option value="vip">VIP High-Spend Patrons (42 reach)</option>
                  <option value="cart_abandoners">Active Cart Abandoners (28 reach)</option>
                  <option value="inactive">Inactive Over 30 Days (35 reach)</option>
                </select>
              </div>
            </div>

            {/* Communication Channels */}
            <div>
              <label className="font-bold text-gray-700 block mb-2">Delivery Channels</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: 'push', label: 'Web Push', icon: Bell },
                  { id: 'email', label: 'Email', icon: Mail },
                  { id: 'sms', label: 'SMS (DLT)', icon: Smartphone },
                  { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                ].map((ch) => {
                  const Icon = ch.icon;
                  const isSelected = channels.includes(ch.id);
                  return (
                    <button
                      type="button"
                      key={ch.id}
                      onClick={() => toggleChannel(ch.id)}
                      className={`p-3 rounded-xl border flex items-center gap-2 transition text-left ${
                        isSelected
                          ? 'border-[#1A1A2E] bg-[#1A1A2E] text-white shadow-sm'
                          : 'border-[#E8E8E4] bg-[#FAFAF8] text-gray-600 hover:border-black'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-[#E8C547]' : 'text-gray-500'}`} />
                      <span className="font-semibold text-xs">{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Content Fields */}
            {channels.includes('email') && (
              <div>
                <label className="font-bold text-gray-700 block mb-1">Email Subject Line</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl focus:outline-none"
                />
              </div>
            )}

            {channels.includes('push') && (
              <div>
                <label className="font-bold text-gray-700 block mb-1">Push Notification Title</label>
                <input
                  type="text"
                  value={pushTitle}
                  onChange={(e) => setPushTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl focus:outline-none"
                />
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-bold text-gray-700">Message Content Body *</label>
                <span className="text-[10px] text-gray-400">Supports &#123;&#123;customer_name&#125;&#125;, &#123;&#123;coupon_code&#125;&#125;</span>
              </div>
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Promotional Coupon</label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. ATELIER10"
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono text-xs uppercase"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Destination Deep Link</label>
                <input
                  type="text"
                  value={deepLink}
                  onChange={(e) => setDeepLink(e.target.value)}
                  placeholder="e.g. /cart or /outfit-builder"
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl text-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E8E4] flex items-center justify-between">
            <button
              onClick={handleSaveDraft}
              disabled={submitting || !name}
              className="px-5 py-2.5 border border-[#E8E8E4] hover:border-black rounded-xl text-xs font-semibold text-gray-700 transition"
            >
              Save as Draft
            </button>
            <button
              onClick={() => setConfirmModalOpen(true)}
              disabled={submitting || !name}
              className="px-6 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5 text-[#E8C547]" /> Broadcast to {audienceEstimate} Clients
            </button>
          </div>
        </div>

        {/* Right Column: Live Omnichannel Preview */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-3">
              <h3 className="font-serif text-sm font-bold text-[#1A1A2E] flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-[#E8C547]" /> Live Client Preview
              </h3>
              <span className="text-[10px] text-gray-400">Sample: Vikramaditya S.</span>
            </div>

            {/* Push Preview Box */}
            {channels.includes('push') && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Browser Push Preview</span>
                <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-start gap-3 shadow-sm">
                  <div className="w-7 h-7 rounded-lg bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center shrink-0 text-xs font-bold">
                    N
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-bold text-xs text-[#1A1A2E] block truncate">{pushTitle || name}</span>
                    <p className="text-[11px] text-gray-600 line-clamp-2 mt-0.5">{previewRendered}</p>
                    <span className="text-[9px] text-gray-400 block mt-1">nexus-store.com &bull; just now</span>
                  </div>
                </div>
              </div>
            )}

            {/* Email Preview Box */}
            {channels.includes('email') && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Email Preview</span>
                <div className="p-4 bg-white rounded-xl border border-[#E8E8E4] space-y-2 text-xs">
                  <div className="text-[11px] text-gray-500 border-b border-gray-100 pb-1.5">
                    <strong>From:</strong> NEXUS Atelier &lt;orders@nexus-store.com&gt;<br />
                    <strong>Subject:</strong> {subject}
                  </div>
                  <p className="text-gray-700 leading-relaxed text-xs">{previewRendered}</p>
                  {couponCode && (
                    <div className="p-2 bg-[#FAFAF8] border border-dashed border-[#1A1A2E] rounded text-center font-mono font-bold text-[#1A1A2E]">
                      Code: {couponCode}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* WhatsApp Preview */}
            {channels.includes('whatsapp') && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">WhatsApp Template Preview</span>
                <div className="p-3 bg-[#E7F8E8] rounded-xl border border-[#C2E9C5] text-xs text-[#123E1E] space-y-1">
                  <span className="font-bold text-[11px] block">NEXUS Official Business</span>
                  <p className="text-[11px]">{previewRendered}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Large Blast */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Confirm Campaign Broadcast</h3>
              <p className="text-xs text-gray-500">
                You are about to broadcast "{name}" across {channels.join(', ').toUpperCase()} to{' '}
                <strong>{audienceEstimate} verified client profiles</strong>.
              </p>
            </div>

            <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] text-[11px] text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Quiet Hours:</span>
                <span className="font-semibold text-emerald-700">Enforced (22:00 - 08:00 IST)</span>
              </div>
              <div className="flex justify-between">
                <span>Frequency Cap:</span>
                <span className="font-semibold text-emerald-700">Max 2 messages/day per client</span>
              </div>
              <div className="flex justify-between">
                <span>Simulator Mode:</span>
                <span className="font-semibold text-amber-700">[SIMULATED - SANDBOX]</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setConfirmModalOpen(false)}
                className="flex-1 py-2.5 border border-[#E8E8E4] text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmModalOpen(false);
                  handleBroadcast();
                }}
                className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition shadow"
              >
                Confirm & Launch
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
