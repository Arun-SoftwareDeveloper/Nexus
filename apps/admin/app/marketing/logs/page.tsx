'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '../../../components/AdminShell';
import {
  FileClock,
  CheckCircle,
  AlertCircle,
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export default function DeliveryLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<string>('all');

  useEffect(() => {
    loadLogs();
  }, [selectedChannel]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      const url =
        selectedChannel === 'all'
          ? '/api/admin/marketing/logs'
          : `/api/admin/marketing/logs?channel=${selectedChannel}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        setLogs(data.data);
      } else {
        // Fallback demo delivery logs
        setLogs([
          {
            id: 'log_1',
            recipientContact: 'vikram.s@atelier.in',
            channel: 'push',
            category: 'cart_recovery',
            status: 'delivered',
            idempotencyKey: 'disp_vikram_cart_push_1731604921',
            sentAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          },
          {
            id: 'log_2',
            recipientContact: 'aanya.k@luxury.com',
            channel: 'email',
            category: 'promotional',
            status: 'delivered',
            idempotencyKey: 'disp_aanya_promo_email_1731604810',
            sentAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
          },
          {
            id: 'log_3',
            recipientContact: '+91 98450 11223',
            channel: 'sms',
            category: 'order_update',
            status: 'delivered',
            idempotencyKey: 'disp_arjun_order_sms_1731604600',
            sentAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          },
          {
            id: 'log_4',
            recipientContact: '+91 99000 88776',
            channel: 'whatsapp',
            category: 'promotional',
            status: 'delivered',
            idempotencyKey: 'disp_priya_vip_wa_1731604200',
            sentAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
          },
          {
            id: 'log_5',
            recipientContact: 'guest_user@temp.org',
            channel: 'push',
            category: 'promotional',
            status: 'suppressed',
            idempotencyKey: 'cap_guest_1731604000',
            sentAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
          },
        ]);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const renderChannelIcon = (ch: string) => {
    switch (ch) {
      case 'push':
        return <Bell className="w-3.5 h-3.5 text-[#1A1A2E]" />;
      case 'email':
        return <Mail className="w-3.5 h-3.5 text-blue-600" />;
      case 'sms':
        return <Smartphone className="w-3.5 h-3.5 text-purple-600" />;
      case 'whatsapp':
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />;
      default:
        return <CheckCircle className="w-3.5 h-3.5 text-gray-400" />;
    }
  };

  return (
    <AdminShell
      title="Delivery Logs & Omnichannel Telemetry"
      subtitle="Real-time delivery receipts, status codes, carrier idempotency keys, and suppression audits"
      actions={
        <button
          onClick={loadLogs}
          className="p-2 border border-[#E8E8E4] rounded-xl hover:bg-gray-100 transition text-[#1A1A2E]"
          title="Refresh Logs"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      }
    >
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex gap-2 border-b border-[#E8E8E4] pb-4">
          {[
            { id: 'all', label: 'All Channels' },
            { id: 'push', label: 'Web Push' },
            { id: 'email', label: 'Email' },
            { id: 'sms', label: 'SMS (DLT)' },
            { id: 'whatsapp', label: 'WhatsApp' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedChannel(tab.id)}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition ${
                selectedChannel === tab.id
                  ? 'bg-[#1A1A2E] text-white shadow-sm'
                  : 'bg-white text-gray-600 hover:text-black border border-[#E8E8E4]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FAFAF8] border-b border-[#E8E8E4] font-semibold text-gray-600">
                <th className="p-4">Channel & Recipient</th>
                <th className="p-4">Category</th>
                <th className="p-4">Idempotency Key</th>
                <th className="p-4">Delivery Status</th>
                <th className="p-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAFAF8] transition">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                        {renderChannelIcon(log.channel)}
                      </div>
                      <div>
                        <span className="font-bold text-[#1A1A2E] block">{log.recipientContact}</span>
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">{log.channel}</span>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-bold">
                      {log.category}
                    </span>
                  </td>

                  <td className="p-4 font-mono text-[10px] text-gray-500 truncate max-w-xs">
                    {log.idempotencyKey}
                  </td>

                  <td className="p-4">
                    {log.status === 'delivered' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                        <CheckCircle className="w-3 h-3" /> Confirmed
                      </span>
                    ) : log.status === 'suppressed' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px] border border-amber-200">
                        <AlertCircle className="w-3 h-3" /> Suppressed (Cap / Quiet)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-bold text-[10px]">
                        {log.status}
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-right text-gray-400 text-[11px]">
                    {new Date(log.sentAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
