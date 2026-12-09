'use client';

import React, { useState } from 'react';
import {
  X,
  MessageCircle,
  PhoneCall,
  Calendar,
  Sparkles,
  Scissors,
  CheckCircle2,
  Clock,
  ShieldCheck,
  HeartHandshake,
  ArrowRight,
} from 'lucide-react';

interface HumanConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  productContext?: {
    title?: string;
    sku?: string;
  };
}

export default function HumanConciergeModal({
  isOpen,
  onClose,
  productContext,
}: HumanConciergeModalProps) {
  const [tab, setTab] = useState<'whatsapp' | 'callback' | 'alterations'>('whatsapp');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [questionTopic, setQuestionTopic] = useState('sizing');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmitCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    try {
      await fetch('/api/support/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          subject: `Callback Request: ${questionTopic}`,
          category: questionTopic,
          message: notes || `Customer requested a stylist callback on ${phone} regarding ${questionTopic}${productContext?.title ? ` for "${productContext.title}"` : ''}.`,
          source: 'concierge_modal',
        }),
      });
    } catch {
      // Non-blocking
    }
    setSubmitted(true);
  };

  const whatsappMessage = encodeURIComponent(
    productContext?.title
      ? `Hello NEXUS Stylist, I'm looking at "${productContext.title}" and would love your guidance on fabric drape, sizing, and styling.`
      : `Hello NEXUS Stylist, I'd love your personal advice on finding the right fit and curating looks for an upcoming occasion.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#E8E8E4] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header with Luxury Brand Touch */}
        <div className="bg-[#1A1A2E] text-white p-6 relative overflow-hidden shrink-0">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#E8C547]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8C547] to-[#D4AF37] text-[#1A1A2E] flex items-center justify-center shadow-md font-serif font-bold text-lg">
                <HeartHandshake className="w-6 h-6 text-[#1A1A2E]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-lg font-bold text-white">NEXUS Personal Stylist & Concierge</h3>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Online in Atelier
                  </span>
                </div>
                <p className="text-xs text-gray-300 mt-0.5">
                  Real human tailoring guidance, bespoke fit consultations & personal care.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Selector */}
          <div className="flex gap-2 mt-5 bg-white/10 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => { setTab('whatsapp'); setSubmitted(false); }}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                tab === 'whatsapp' ? 'bg-[#E8C547] text-[#1A1A2E] shadow-sm' : 'text-gray-300 hover:text-white'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Chat</span>
            </button>

            <button
              onClick={() => { setTab('callback'); setSubmitted(false); }}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                tab === 'callback' ? 'bg-[#E8C547] text-[#1A1A2E] shadow-sm' : 'text-gray-300 hover:text-white'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Request Callback</span>
            </button>

            <button
              onClick={() => { setTab('alterations'); setSubmitted(false); }}
              className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                tab === 'alterations' ? 'bg-[#E8C547] text-[#1A1A2E] shadow-sm' : 'text-gray-300 hover:text-white'
              }`}
            >
              <Scissors className="w-3.5 h-3.5" />
              <span>Fit & Alteration Promise</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-gray-700 text-xs">
          
          {/* TAB 1: WhatsApp Chat */}
          {tab === 'whatsapp' && (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">Chat directly with Master Stylist Ramesh & Team</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">
                    Have questions about sleeve length, fabric breathability, or matching an existing suit? Send a message and get honest answers from a real tailor in 5 minutes.
                  </p>
                </div>
              </div>

              {productContext?.title && (
                <div className="p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4]">
                  <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Regarding Piece</span>
                  <div className="font-semibold text-gray-900 mt-0.5">{productContext.title}</div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">What our stylists can help with:</div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2.5 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center gap-2">
                    <span className="text-[#E8C547] font-bold">✓</span> Precise shoulder & chest measurements
                  </div>
                  <div className="p-2.5 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center gap-2">
                    <span className="text-[#E8C547] font-bold">✓</span> Occasion styling (weddings, galas, meetings)
                  </div>
                  <div className="p-2.5 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center gap-2">
                    <span className="text-[#E8C547] font-bold">✓</span> Fabric care & lining details
                  </div>
                  <div className="p-2.5 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-center gap-2">
                    <span className="text-[#E8C547] font-bold">✓</span> Doorstep home trial coordination
                  </div>
                </div>
              </div>

              {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ? (
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 active:scale-98"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open WhatsApp & Chat with Stylist ({process.env.NEXT_PUBLIC_WHATSAPP_NUMBER})</span>
                </a>
              ) : (
                <a
                  href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'arunramasamy1711@gmail.com'}?subject=${encodeURIComponent('NEXUS Stylist Inquiry')}&body=${whatsappMessage}`}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 active:scale-98"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Email Concierge ({process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'arunramasamy1711@gmail.com'})</span>
                </a>
              )}

              <p className="text-[10px] text-center text-gray-400">
                Desk Hours: Monday – Sunday, 8:00 AM – 11:00 PM IST &bull; Average reply time: 4 mins
              </p>
            </div>
          )}

          {/* TAB 2: Request Callback */}
          {tab === 'callback' && (
            <div>
              {submitted ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="font-serif text-lg font-bold text-[#1A1A2E]">Callback Request Received</h4>
                  <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
                    Thank you, <strong className="text-gray-900">{name}</strong>! Stylist Ananya will call you on <strong className="text-gray-900">{phone}</strong> within 15 minutes.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="text-xs text-[#1A1A2E] underline font-semibold mt-2"
                  >
                    Send another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitCallback} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Arun Sharma"
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-700 block mb-1">Phone Number (with WhatsApp) *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-gray-700 block mb-1">How can our stylist assist you?</label>
                    <select
                      value={questionTopic}
                      onChange={(e) => setQuestionTopic(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs bg-white focus:outline-none focus:border-[#1A1A2E]"
                    >
                      <option value="sizing">Confirming my exact size & shoulder measurements</option>
                      <option value="styling">Styling recommendations for an upcoming event / wedding</option>
                      <option value="alterations">Custom tailor alteration request (cuff, length)</option>
                      <option value="swatches">Requesting physical fabric swatches</option>
                      <option value="corporate">Gifting & Bespoke Corporate Order</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-gray-700 block mb-1">Additional details (Optional)</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. I usually wear size 40, but my shoulders are slightly broader..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#E8C547]" />
                    <span>Request Callback from Master Stylist</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: Alteration Promise */}
          {tab === 'alterations' && (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center shrink-0 font-bold">
                  <Scissors className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">The NEXUS Human Fit Promise</h4>
                  <p className="text-[11px] text-gray-600 mt-0.5 leading-relaxed">
                    We believe luxury garments should feel sculpted to your silhouette. If your delivered piece needs a slight hem or cuff adjustment:
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-white border border-[#E8E8E4] rounded-xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">1</div>
                  <div>
                    <strong className="text-gray-900 block">Visit Any Local Master Tailor</strong>
                    <span className="text-gray-500 text-[11px]">Get your trousers hemmed or jacket waist tapered by your trusted neighborhood master tailor.</span>
                  </div>
                </div>

                <div className="p-3 bg-white border border-[#E8E8E4] rounded-xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">2</div>
                  <div>
                    <strong className="text-gray-900 block">We Reimburse Up to ₹500</strong>
                    <span className="text-gray-500 text-[11px]">Send a photo of your tailor's receipt via WhatsApp or email. We credit your bank or UPI immediately.</span>
                  </div>
                </div>

                <div className="p-3 bg-white border border-[#E8E8E4] rounded-xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">3</div>
                  <div>
                    <strong className="text-gray-900 block">Free Doorstep Size Swaps</strong>
                    <span className="text-gray-500 text-[11px]">Prefer a completely different size? Our courier delivers the new size and picks up the old one simultaneously.</span>
                  </div>
                </div>
              </div>

              <div className="text-center pt-1">
                <a
                  href="/help"
                  onClick={onClose}
                  className="text-xs text-[#1A1A2E] font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <span>Learn more about our Tailoring & Care Guarantees</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer Reassurance */}
        <div className="p-4 bg-[#FAFAF8] border-t border-[#E8E8E4] flex items-center justify-between text-[11px] text-gray-500 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>NEXUS Concierge &bull; Bengaluru & Mumbai</span>
          </div>
          <span className="text-gray-400">
            {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'arunramasamy1711@gmail.com'}
          </span>
        </div>
      </div>
    </div>
  );
}
