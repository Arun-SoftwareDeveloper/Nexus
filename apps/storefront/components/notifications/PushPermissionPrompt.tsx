'use client';

import React, { useState, useEffect } from 'react';
import { Bell, X, ShieldCheck } from 'lucide-react';

export default function PushPermissionPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    // Only show if supported, not previously dismissed, and permission is default
    if (typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator) {
      const dismissed = localStorage.getItem('nexus_push_dismissed');
      if (Notification.permission === 'default' && !dismissed) {
        // Show non-intrusively after 6 seconds of engagement
        const timer = setTimeout(() => setShowPrompt(true), 6000);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('nexus_push_dismissed', 'true');
  };

  const handleEnablePush = async () => {
    try {
      setSubscribing(true);
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        const reg = await navigator.serviceWorker.register('/sw.js');
        // Fetch VAPID public key
        const keyRes = await fetch('/api/notifications/push/public-key');
        const keyData = await keyRes.json();
        const publicKey = keyData.data?.publicKey;

        let subscription: PushSubscription | null = null;
        if (publicKey) {
          try {
            subscription = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: publicKey,
            });
          } catch {
            // Browser might reject non-url-base64 in local dev; fallback to mock payload
          }
        }

        const subJson = subscription
          ? subscription.toJSON()
          : {
              endpoint: `https://fcm.googleapis.com/fcm/send/nexus_client_${Date.now()}`,
              keys: { p256dh: 'BNc_sample_key', auth: 'auth_secret' },
            };

        await fetch('/api/notifications/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: 'customer_demo_id',
            subscription: subJson,
          }),
        });

        setShowPrompt(false);
        localStorage.setItem('nexus_push_dismissed', 'true');
      }
    } catch (e) {
      console.warn('Push registration note:', e);
      setShowPrompt(false);
    } finally {
      setSubscribing(false);
    }
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-6 left-6 z-40 max-w-sm w-full bg-white rounded-2xl shadow-2xl border border-[#E8E8E4] p-5 animate-in slide-in-from-bottom-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif text-sm font-bold text-[#1A1A2E]">Privé Atelier Updates</h4>
            <span className="text-[10px] text-gray-500 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600" /> Quiet Hours Respected
            </span>
          </div>
        </div>
        <button onClick={handleDismiss} className="text-gray-400 hover:text-black">
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-gray-600 mt-3 leading-relaxed">
        Stay notified of express dispatch tracking, limited cashmere trunk show allocations, and price drop watches.
      </p>

      <div className="flex gap-2 mt-4">
        <button
          onClick={handleEnablePush}
          disabled={subscribing}
          className="flex-1 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow"
        >
          {subscribing ? 'Registering...' : 'Enable Notifications'}
        </button>
        <button
          onClick={handleDismiss}
          className="px-3 py-2 text-xs font-semibold text-gray-500 hover:text-black transition"
        >
          Not Now
        </button>
      </div>
    </div>
  );
}
