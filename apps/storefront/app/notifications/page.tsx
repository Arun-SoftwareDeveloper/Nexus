'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCheck,
  Package,
  Sparkles,
  ShieldCheck,
  Tag,
  ArrowRight,
  Filter,
  Trash2,
  Loader2,
  MailCheck,
} from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

interface CustomerNotification {
  _id: string;
  type: string;
  title: string;
  message?: string;
  description?: string;
  createdAt: string;
  read: boolean;
  isRead?: boolean;
  link?: string;
  actionUrl?: string;
  linkLabel?: string;
}

export default function NotificationsCenterPage() {
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'order' | 'promo'>('all');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/me/notifications', { headers, credentials: 'include' });
      if (res.status === 401) {
        setNotifications([]);
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setNotifications(data.data);
      } else {
        setNotifications([]);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAllAsRead = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      setNotifications((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));

      await fetch('/api/me/notifications', {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ markAll: true }),
      });
    } catch (err) {
      console.error('Error marking all read:', err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true, isRead: true } : n))
      );

      await fetch('/api/me/notifications', {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error('Error marking read:', err);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      setNotifications((prev) => prev.filter((n) => n._id !== id));

      await fetch(`/api/me/notifications?id=${id}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const isItemRead = (n: CustomerNotification) => n.read ?? n.isRead ?? false;

  const filtered = notifications.filter((n) => {
    const isRead = isItemRead(n);
    if (activeTab === 'unread') return !isRead;
    if (activeTab === 'order') return n.type === 'order' || n.type === 'shipping';
    if (activeTab === 'promo') return n.type === 'promo' || n.type === 'marketing' || n.type === 'ai';
    return true;
  });

  const unreadCount = notifications.filter((n) => !isItemRead(n)).length;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'order':
      case 'shipping':
        return <Package className="w-5 h-5 text-purple-600" />;
      case 'ai':
        return <Sparkles className="w-5 h-5 text-amber-500" />;
      case 'promo':
      case 'marketing':
        return <Tag className="w-5 h-5 text-emerald-600" />;
      case 'system':
      case 'security':
      default:
        return <ShieldCheck className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-[#E8E8E4]">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E] flex items-center gap-3">
              <span>Notification Center</span>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E8C547] text-[#1A1A2E]">
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Personalized delivery updates, security alerts, and private offers
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white border border-[#E8E8E4] text-gray-700 hover:bg-gray-50 transition"
            >
              <CheckCheck className="w-4 h-4 text-[#2D7A5F]" />
              <span>Mark all as read</span>
            </button>
          )}
        </div>

        {/* Tab Filters */}
        <div className="flex gap-2 border-b border-[#E8E8E4] pb-3 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'all' ? 'bg-[#1A1A2E] text-white' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            All Updates ({notifications.length})
          </button>
          <button
            onClick={() => setActiveTab('unread')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'unread' ? 'bg-[#1A1A2E] text-white' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            Unread ({unreadCount})
          </button>
          <button
            onClick={() => setActiveTab('order')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'order' ? 'bg-[#1A1A2E] text-white' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            Orders & Delivery
          </button>
          <button
            onClick={() => setActiveTab('promo')}
            className={`px-3 py-1.5 rounded-lg transition ${
              activeTab === 'promo' ? 'bg-[#1A1A2E] text-white' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            Privé & Offers
          </button>
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-xs text-gray-500 space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#1A1A2E]" />
            <span>Loading notifications...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-[#E8E8E4] text-center space-y-3">
            <div className="w-14 h-14 bg-[#FAFAF8] rounded-full flex items-center justify-center mx-auto text-gray-400">
              <MailCheck className="w-7 h-7" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">All Caught Up</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              You have no active notifications in this category. Live order updates and account alerts will be delivered here in real time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((notif) => {
              const isRead = isItemRead(notif);
              const notifLink = notif.link || notif.actionUrl;
              const formattedTime = notif.createdAt
                ? new Date(notif.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Just now';

              return (
                <div
                  key={notif._id}
                  className={`p-5 rounded-2xl border transition relative flex items-start gap-4 ${
                    isRead
                      ? 'bg-white border-[#E8E8E4] opacity-80'
                      : 'bg-white border-blue-200 shadow-sm ring-1 ring-blue-100'
                  }`}
                >
                  <div className="p-2.5 rounded-xl bg-gray-50 shrink-0">{getTypeIcon(notif.type)}</div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#1A1A2E]">{notif.title}</h4>
                      <span className="text-[11px] text-gray-400 font-mono">{formattedTime}</span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed">{notif.message || notif.description}</p>

                    <div className="flex items-center gap-4 pt-2">
                      {notifLink && (
                        <Link
                          href={notifLink}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A1A2E] hover:underline"
                        >
                          <span>{notif.linkLabel || 'View Details'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      {!isRead && (
                        <button
                          onClick={() => markAsRead(notif._id)}
                          className="text-xs text-gray-400 hover:text-black transition"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteNotification(notif._id)}
                    className="text-gray-300 hover:text-red-500 transition p-1"
                    title="Dismiss"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
