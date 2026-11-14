'use client';

import React, { useState, useEffect } from 'react';
import { Bell, CheckCheck, Filter, ShieldCheck, ArrowLeft, Sliders, ExternalLink } from 'lucide-react';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: string;
  priority: string;
  deepLink?: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationCenterPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notifications?userId=customer_demo_id');
      const data = await res.json();
      if (data.success && data.data) {
        setNotifications(data.data.notifications);
        setUnreadCount(data.data.unreadCount);
      } else {
        // Fallback demo notifications
        setNotifications([
          {
            id: 'n1',
            title: 'Your order NX-8921-26 is Out for Delivery',
            message: 'Shiprocket courier assigned. Express delivery expected by 5:00 PM today.',
            category: 'order_update',
            priority: 'high',
            deepLink: '/orders/track',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'n2',
            title: 'Still thinking about it?',
            message: 'Your Double-Breasted Wool-Cashmere Blazer is reserved in your shopping bag.',
            category: 'cart_recovery',
            priority: 'normal',
            deepLink: '/cart',
            isRead: false,
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          },
          {
            id: 'n3',
            title: 'Privé Club Gold Tier Unlocked',
            message: 'Congratulations! You have earned 1,250 reward points unlocking complimentary bespoke tailoring.',
            category: 'promotional',
            priority: 'normal',
            deepLink: '/account/rewards',
            isRead: true,
            createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          },
        ]);
        setUnreadCount(2);
      }
    } catch {
      // Mock fallback
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notificationId: id, userId: 'customer_demo_id' }),
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAll: true, userId: 'customer_demo_id' }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const filtered =
    selectedCategory === 'all'
      ? notifications
      : notifications.filter((n) => n.category === selectedCategory);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/account" className="p-2 border border-[#E8E8E4] rounded-xl hover:bg-gray-100 transition">
              <ArrowLeft className="w-4 h-4 text-[#1A1A2E]" />
            </a>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#1A1A2E] flex items-center gap-2">
                Notification Center
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 bg-[#E8C547] text-[#1A1A2E] text-[10px] font-bold rounded-full">
                    {unreadCount} Unread
                  </span>
                )}
              </h1>
              <p className="text-xs text-gray-500">Order updates, price drop alerts, and atelier privileges</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllRead}
              className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-black transition flex items-center gap-1 border border-[#E8E8E4] rounded-xl"
            >
              <CheckCheck className="w-3.5 h-3.5 text-emerald-600" /> Mark all read
            </button>
            <a
              href="/account/notifications/preferences"
              className="p-2 border border-[#E8E8E4] text-gray-600 hover:text-[#1A1A2E] rounded-xl transition"
              title="Notification Preferences"
            >
              <Sliders className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Category Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'order_update', label: 'Order Updates' },
            { id: 'cart_recovery', label: 'Shopping Bag' },
            { id: 'price_drop', label: 'Price Drops' },
            { id: 'promotional', label: 'Privileges & Offers' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition border ${
                selectedCategory === cat.id
                  ? 'bg-[#1A1A2E] text-white border-[#1A1A2E]'
                  : 'bg-white text-gray-600 border-[#E8E8E4] hover:border-black'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-[#1A1A2E] border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 bg-white rounded-3xl border border-[#E8E8E4] text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#FAFAF8] text-gray-400 flex items-center justify-center mx-auto">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">All Caught Up</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              You have no notifications in this category. We will notify you when express dispatches or private trunk shows occur.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => handleMarkAsRead(item.id)}
                className={`p-5 rounded-2xl border transition cursor-pointer flex items-start gap-4 ${
                  item.isRead
                    ? 'bg-white border-[#E8E8E4] opacity-80'
                    : 'bg-white border-[#1A1A2E] shadow-sm ring-1 ring-[#1A1A2E]/5'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    item.isRead ? 'bg-gray-100 text-gray-400' : 'bg-[#1A1A2E] text-[#E8C547]'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif text-sm font-bold text-[#1A1A2E]">{item.title}</h4>
                    <span className="text-[10px] text-gray-400">
                      {new Date(item.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.message}</p>

                  {item.deepLink && (
                    <div className="pt-2">
                      <a
                        href={item.deepLink}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A1A2E] hover:underline"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-3 h-3 text-[#E8C547]" />
                      </a>
                    </div>
                  )}
                </div>

                {!item.isRead && <span className="w-2.5 h-2.5 rounded-full bg-[#E8C547] shrink-0 mt-1" />}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
