'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldAlert,
  Boxes,
  ShoppingCart,
  FileCheck2,
  ExternalLink,
  Filter,
  Check,
} from 'lucide-react';
import Link from 'next/link';

interface AdminNotification {
  id: string;
  title: string;
  message: string;
  category: 'APPROVALS' | 'INVENTORY' | 'SECURITY' | 'ORDERS' | 'SYSTEM';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  isRead: boolean;
  timestamp: string;
  actionUrl: string;
  actionLabel: string;
}

const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'notif_1',
    title: 'Maker-Checker Approval Required',
    message: 'A proposed price change for "Cashmere Overcoat" (SKU-OVERCOAT-01) requires SuperAdmin sign-off.',
    category: 'APPROVALS',
    severity: 'CRITICAL',
    isRead: false,
    timestamp: '5 minutes ago',
    actionUrl: '/approvals',
    actionLabel: 'Review Request',
  },
  {
    id: 'notif_2',
    title: 'Imminent Stockout Risk Alert',
    message: '3 top-selling SKUs have less than 4 days of inventory runway remaining based on 30-day velocity.',
    category: 'INVENTORY',
    severity: 'CRITICAL',
    isRead: false,
    timestamp: '18 minutes ago',
    actionUrl: '/inventory/ai-control',
    actionLabel: 'Open Inventory Desk',
  },
  {
    id: 'notif_3',
    title: 'High-Ticket COD Order Flagged',
    message: 'Order #NX-88392 exceeds ₹15,000 threshold for Cash on Delivery. Security tele-verification recommended.',
    category: 'SECURITY',
    severity: 'WARNING',
    isRead: false,
    timestamp: '42 minutes ago',
    actionUrl: '/orders',
    actionLabel: 'Inspect Order',
  },
  {
    id: 'notif_4',
    title: 'High Return Rate Anomaly Detected',
    message: 'SKU "Italian Linen Oxford Shirt" reached a 7.4% customer return rate over the last 14 days.',
    category: 'SYSTEM',
    severity: 'WARNING',
    isRead: true,
    timestamp: '2 hours ago',
    actionUrl: '/products/intelligence',
    actionLabel: 'Audit Sizing & Quality',
  },
  {
    id: 'notif_5',
    title: 'Executive BI Forecast Available',
    message: 'Next month projected revenue model updated based on recent 550 transactor orders with 94% confidence.',
    category: 'SYSTEM',
    severity: 'INFO',
    isRead: true,
    timestamp: '5 hours ago',
    actionUrl: '/ai-copilot',
    actionLabel: 'View Projection',
  },
];

export default function AdminNotificationCenterPage() {
  const [notifications, setNotifications] = useState<AdminNotification[]>(INITIAL_NOTIFICATIONS);
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'>('ALL');
  const [filterUnreadOnly, setFilterUnreadOnly] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const toggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setStatusMessage('All notifications marked as read.');
  };

  const filtered = notifications.filter((n) => {
    if (filterSeverity !== 'ALL' && n.severity !== filterSeverity) return false;
    if (filterUnreadOnly && n.isRead) return false;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getCategoryIcon = (category: AdminNotification['category']) => {
    switch (category) {
      case 'APPROVALS':
        return <FileCheck2 className="w-4 h-4 text-amber-500" />;
      case 'INVENTORY':
        return <Boxes className="w-4 h-4 text-red-500" />;
      case 'SECURITY':
        return <ShieldAlert className="w-4 h-4 text-purple-500" />;
      case 'ORDERS':
        return <ShoppingCart className="w-4 h-4 text-blue-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <AdminShell
      title="Enterprise Notification & Anomaly Hub"
      subtitle="Real-time operational alerts, Maker-Checker pending approvals, inventory thresholds, and risk detections."
      actions={
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="px-3.5 py-1.5 bg-[#1A1A2E] text-white hover:bg-black rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
            >
              <Check className="w-3.5 h-3.5 text-[#E8C547]" />
              <span>Mark All as Read ({unreadCount})</span>
            </button>
          )}
        </div>
      }
    >
      {/* Toast Notification */}
      {statusMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-emerald-800 hover:text-black font-bold text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm">
        <div className="flex items-center gap-2">
          {(['ALL', 'CRITICAL', 'WARNING', 'INFO'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filterSeverity === sev
                  ? 'bg-[#1A1A2E] text-white shadow-sm'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={filterUnreadOnly}
            onChange={(e) => setFilterUnreadOnly(e.target.checked)}
            className="rounded border-gray-300 text-[#1A1A2E] focus:ring-0 w-4 h-4"
          />
          <span>Show Unread Only ({unreadCount})</span>
        </label>
      </div>

      {/* Notification List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#E8E8E4] shadow-sm text-gray-400">
            <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-xs font-medium">No alerts match the selected filter criteria.</p>
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                item.isRead
                  ? 'bg-white border-[#E8E8E4] opacity-80'
                  : 'bg-white border-l-4 border-l-[#E8C547] border-[#E8E8E4]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 shrink-0 mt-0.5">
                  {getCategoryIcon(item.category)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-[#1A1A2E]">{item.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.severity === 'CRITICAL'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : item.severity === 'WARNING'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">{item.timestamp}</span>
                  </div>

                  <p className="text-xs text-gray-600 leading-relaxed max-w-3xl">
                    {item.message}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                <Link
                  href={item.actionUrl}
                  className="px-3.5 py-1.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-sm"
                >
                  <span>{item.actionLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>

                <button
                  onClick={() => toggleRead(item.id)}
                  className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition"
                >
                  {item.isRead ? 'Mark Unread' : 'Dismiss'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
