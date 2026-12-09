'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, MessageSquare, CheckCircle2, ArrowRight } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import { Input, Dropdown, Button, Card, Badge } from '@/components/ui';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    orderNumber: '',
    subject: 'Order Inquiry',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketInfo, setTicketInfo] = useState<{ ticketNumber?: string; aiReply?: string; aiModelUsed?: string } | null>(null);

  const subjectOptions = [
    { value: 'Order Inquiry', label: 'Order Inquiry & Dispatch', badge: 'Fast Track' },
    { value: 'Bespoke Sizing', label: 'Bespoke Sizing & Fit Guidance', badge: 'Master Tailor' },
    { value: 'Return or Exchange', label: 'Return or Exchange Request' },
    { value: 'Privé Club Privilege', label: 'Privé Club Privileges', badge: 'VIP' },
    { value: 'Corporate / Gifting', label: 'Corporate Gifting & Wholesale' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/support/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          orderNumber: form.orderNumber,
          subject: form.subject,
          category: form.subject,
          message: form.message,
          source: 'contact_page',
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setTicketInfo(json.data);
      }
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-12 flex-1 w-full">
        {/* Title & Introduction */}
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E8C547] bg-[#1A1A2E] px-3.5 py-1 rounded-full">
            Client Concierge
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1A1A2E]">
            We Are At Your Service
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
            Whether you require tailored fit guidance, order assistance, or private appointment bookings, our concierge team is dedicated to your satisfaction.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details & Atelier Info (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8E8E4] shadow-xs space-y-6">
              <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">
                Maison Flagship & Concierge
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#E8C547]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Flagship Atelier</h4>
                    <p className="text-gray-500 mt-0.5 leading-relaxed">
                      #42, 100ft Road, Indiranagar, Bengaluru, Karnataka 560038, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#E8C547]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Phone & WhatsApp</h4>
                    <p className="text-gray-500 mt-0.5">
                      {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || 'Direct Concierge Callback (Request via form or Live Support)'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[#E8C547]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Email Address</h4>
                    <p className="text-gray-500 mt-0.5">arunramasamy1711@gmail.com</p>
                    <p className="text-gray-400 text-[11px] mt-0.5">Operations: nexusoperations001@gmail.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-[#E8C547]" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Atelier Hours</h4>
                    <p className="text-gray-500 mt-0.5">Monday – Saturday: 10:00 AM – 8:00 PM IST</p>
                    <p className="text-gray-400 text-[11px]">Sunday: By Private Appointment Only</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#1A1A2E] text-white p-6 rounded-3xl border border-[#2A2A42] space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8C547]">
                Instant Response
              </span>
              <h4 className="font-serif text-base font-bold">Have an immediate query?</h4>
              <p className="text-xs text-gray-300">
                Click the gold AI Copilot icon in the lower right corner to converse with our shopping assistant 24/7.
              </p>
            </div>
          </div>

          {/* Contact Form (7 cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white p-6 sm:p-10 rounded-3xl border border-[#E8E8E4] shadow-xs">
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#1A1A2E]">
                    Inquiry Received {ticketInfo?.ticketNumber ? `(${ticketInfo.ticketNumber})` : ''}
                  </h3>
                  <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="font-bold text-gray-900">{form.name}</span>. Your request is logged in our Concierge Desk and our team is ready to assist.
                  </p>
                  {ticketInfo?.aiReply && (
                    <div className="bg-[#FAFAF8] border border-[#E8E8E4] rounded-2xl p-4 sm:p-5 text-left max-w-lg mx-auto space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-500">
                        <span>Instant Concierge Response</span>
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{ticketInfo.aiModelUsed || 'Open-Source LLM'}</span>
                      </div>
                      <p className="text-xs text-[#1A1A2E] whitespace-pre-line leading-relaxed">
                        {ticketInfo.aiReply}
                      </p>
                    </div>
                  )}
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        name: '',
                        email: '',
                        orderNumber: '',
                        subject: 'Order Inquiry',
                        message: '',
                      });
                    }}
                    className="px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
                  >
                    Send Another Dispatch
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">
                      Send a Message to Concierge
                    </h3>
                    <Badge variant="gold" dot pulse>Live Concierge</Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Your Full Name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Priya Sharma"
                      clearable
                      onClear={() => setForm({ ...form, name: '' })}
                    />

                    <Input
                      label="Email Address"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      clearable
                      onClear={() => setForm({ ...form, email: '' })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Order Number (Optional)"
                      value={form.orderNumber}
                      onChange={(e) => setForm({ ...form, orderNumber: e.target.value })}
                      placeholder="e.g. NX-8921-26"
                      helperText="Locate on invoice or confirmation dispatch"
                    />

                    <Dropdown
                      label="Nature of Inquiry"
                      required
                      options={subjectOptions}
                      value={form.subject}
                      onChange={(val) => setForm({ ...form, subject: val })}
                      placeholder="Select nature of inquiry"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#1A1A2E] mb-1.5">
                      Message <span className="text-rose-600 font-bold">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Please elaborate on your inquiry, custom sizing preferences, or concierge requirements..."
                      className="w-full px-4 py-3 text-xs bg-white border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] focus:ring-3 focus:ring-[#1A1A2E]/10 transition resize-none shadow-2xs placeholder-gray-400"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    fullWidth
                    rightIcon={<ArrowRight className="w-4 h-4 text-[#E8C547]" />}
                  >
                    Submit Dispatch to Concierge
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
