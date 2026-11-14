'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShieldCheck, Moon, Bell, Mail, Smartphone, MessageSquare } from 'lucide-react';

export default function NotificationPreferencesPage() {
  const [prefs, setPrefs] = useState({
    email: true,
    sms: true,
    whatsapp: true,
    push: true,
    inApp: true,
    categories: {
      orderUpdates: true,
      promotional: false,
      cartReminders: true,
      priceDrops: true,
      recommendations: true,
    },
    quietHours: {
      enabled: true,
      startHour: 22,
      endHour: 8,
      timezone: 'Asia/Kolkata',
    },
  });
  const [savedToast, setSavedToast] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPrefs() {
      try {
        const res = await fetch('/api/notifications/preferences?userId=customer_demo_id');
        const data = await res.json();
        if (data.success && data.data) {
          setPrefs(data.data);
        }
      } catch {
        // Use defaults
      } finally {
        setLoading(false);
      }
    }
    loadPrefs();
  }, []);

  const handleToggleChannel = (channel: keyof typeof prefs) => {
    setPrefs((prev) => ({ ...prev, [channel]: !prev[channel] }));
  };

  const handleToggleCategory = (cat: keyof typeof prefs.categories) => {
    setPrefs((prev) => ({
      ...prev,
      categories: { ...prev.categories, [cat]: !prev.categories[cat] },
    }));
  };

  const handleSave = async () => {
    await fetch('/api/notifications/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: 'customer_demo_id', ...prefs }),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Toast */}
      {savedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-[#2A2A42] animate-in slide-in-from-bottom-4">
          <div className="w-4 h-4 rounded-full bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center text-[10px] font-bold">✓</div>
          <span className="text-xs font-semibold">Consent & Notification Preferences Saved</span>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/account/notifications" className="p-2 border border-[#E8E8E4] rounded-xl hover:bg-gray-100 transition">
              <ArrowLeft className="w-4 h-4 text-[#1A1A2E]" />
            </a>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#1A1A2E]">Notification & Consent Preferences</h1>
              <p className="text-xs text-gray-500">Manage communication channels, privacy consent, and quiet hours</p>
            </div>
          </div>
          <button
            onClick={handleSave}
            className="px-5 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow"
          >
            Save Changes
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {/* Compliance Note */}
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-xs text-emerald-900 leading-relaxed">
            <span className="font-bold block">DPDP & TRAI DLT Compliant Communication</span>
            Essential transactional updates regarding your orders are dispatched under service necessity. You have complete control over promotional marketing across all channels.
          </div>
        </div>

        {/* Communication Channels */}
        <section className="bg-white rounded-3xl border border-[#E8E8E4] p-6 space-y-4 shadow-sm">
          <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Communication Channels</h3>
          
          <div className="divide-y divide-[#F4F4F0] text-xs">
            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-[#1A1A2E]" />
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Browser Web Push</span>
                  <span className="text-gray-500 text-[11px]">Desktop and mobile browser notifications</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.push}
                onChange={() => handleToggleChannel('push')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#1A1A2E]" />
                <div>
                  <span className="font-bold text-[#1A1A2E] block">Email Updates</span>
                  <span className="text-gray-500 text-[11px]">Dispatches, invoices, and lookbook newsletters</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.email}
                onChange={() => handleToggleChannel('email')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-4 h-4 text-[#1A1A2E]" />
                <div>
                  <span className="font-bold text-[#1A1A2E] block">SMS Notifications</span>
                  <span className="text-gray-500 text-[11px]">High-priority OTPs and courier delivery alerts</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.sms}
                onChange={() => handleToggleChannel('sms')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-[#1A1A2E]" />
                <div>
                  <span className="font-bold text-[#1A1A2E] block">WhatsApp Business Alerts</span>
                  <span className="text-gray-500 text-[11px]">Direct atelier concierge, live tracking, and trunk show invites</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs.whatsapp}
                onChange={() => handleToggleChannel('whatsapp')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="bg-white rounded-3xl border border-[#E8E8E4] p-6 space-y-4 shadow-sm">
          <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Content & Notification Types</h3>
          
          <div className="divide-y divide-[#F4F4F0] text-xs">
            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#1A1A2E] block">Order & Shipping Updates</span>
                <span className="text-gray-500 text-[11px]">Order confirmed, Shiprocket tracking number, out for delivery</span>
              </div>
              <input
                type="checkbox"
                checked={prefs.categories.orderUpdates}
                onChange={() => handleToggleCategory('orderUpdates')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#1A1A2E] block">Shopping Bag & Abandoned Cart Reminders</span>
                <span className="text-gray-500 text-[11px]">Occasional reminder when limited stock reserved in your bag</span>
              </div>
              <input
                type="checkbox"
                checked={prefs.categories.cartReminders}
                onChange={() => handleToggleCategory('cartReminders')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#1A1A2E] block">Price Drop & Restock Alerts</span>
                <span className="text-gray-500 text-[11px]">Alerts for watched products in your wishlist</span>
              </div>
              <input
                type="checkbox"
                checked={prefs.categories.priceDrops}
                onChange={() => handleToggleCategory('priceDrops')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-[#1A1A2E] block">Promotional Campaigns & Private Trunk Shows</span>
                <span className="text-gray-500 text-[11px]">Seasonal sales, VIP invitations, and promotional coupons</span>
              </div>
              <input
                type="checkbox"
                checked={prefs.categories.promotional}
                onChange={() => handleToggleCategory('promotional')}
                className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Quiet Hours */}
        <section className="bg-white rounded-3xl border border-[#E8E8E4] p-6 space-y-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Moon className="w-5 h-5 text-[#1A1A2E]" />
            <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Quiet Hours (Indian Timezone)</h3>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">
            Non-urgent promotional notifications will never disturb you between 10:00 PM and 8:00 AM IST.
          </p>
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-semibold text-[#1A1A2E]">Enforce Quiet Hours (10:00 PM - 08:00 AM IST)</span>
            <input
              type="checkbox"
              checked={prefs.quietHours.enabled}
              onChange={() =>
                setPrefs((prev) => ({
                  ...prev,
                  quietHours: { ...prev.quietHours, enabled: !prev.quietHours.enabled },
                }))
              }
              className="w-4 h-4 accent-[#1A1A2E] cursor-pointer"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
