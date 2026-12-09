'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { Button, Textarea, Toast } from '@/components/ui';
import {
  MessageSquareHeart,
  Sparkles,
  Send,
  RefreshCw,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  Package,
  Bot,
  UserCheck,
} from 'lucide-react';

interface TicketMsg {
  sender: 'customer' | 'support' | 'ai_agent';
  senderName?: string;
  message: string;
  timestamp: string;
}

interface CustomerTicket {
  _id: string;
  ticketNumber: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  orderNumber?: string;
  source: string;
  subject: string;
  category: string;
  priority: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  aiModelUsed?: string;
  aiDraftReply?: string;
  messages: TicketMsg[];
  createdAt: string;
  userId?: { email?: string; firstName?: string; lastName?: string };
}

export default function CustomerServicePage() {
  const [tickets, setTickets] = useState<CustomerTicket[]>([]);
  const [stats, setStats] = useState({ open: 0, inProgress: 0, resolved: 0, total: 0 });
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [generatingAi, setGeneratingAi] = useState<boolean>(false);
  const [sending, setSending] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const fetchTickets = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/customer-service?status=${filter}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setTickets(json.data.tickets || []);
          setStats(json.data.stats || { open: 0, inProgress: 0, resolved: 0, total: 0 });
          if (!selectedId && json.data.tickets?.length > 0) {
            const first = json.data.tickets[0];
            setSelectedId(first._id);
            setReplyText(first.aiDraftReply || '');
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets(statusFilter);
  }, [statusFilter]);

  const selectedTicket = tickets.find((t) => t._id === selectedId) || tickets[0] || null;

  const handleSelectTicket = (ticket: CustomerTicket) => {
    setSelectedId(ticket._id);
    setReplyText(ticket.aiDraftReply || '');
  };

  const handleGenerateAiDraft = async () => {
    if (!selectedTicket) return;
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/admin/customer-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedTicket._id,
          action: 'generate_ai_reply',
        }),
      });
      const json = await res.json();
      if (json.success && json.data?.ticket) {
        setReplyText(json.data.ticket.aiDraftReply || '');
        setTickets((prev) => prev.map((t) => (t._id === selectedTicket._id ? json.data.ticket : t)));
        setToast(`✓ Draft generated using ${json.data.llmResult?.modelUsed || 'Open-Source LLM'}`);
        setTimeout(() => setToast(null), 4000);
      }
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSendReply = async (markResolved = true) => {
    if (!selectedTicket || !replyText.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/admin/customer-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedTicket._id,
          action: 'send_reply',
          replyMessage: replyText,
          status: markResolved ? 'RESOLVED' : 'IN_PROGRESS',
        }),
      });
      const json = await res.json();
      if (json.success && json.data?.ticket) {
        setTickets((prev) => prev.map((t) => (t._id === selectedTicket._id ? json.data.ticket : t)));
        setReplyText('');
        setToast('✓ Reply saved & sent to customer!');
        setTimeout(() => setToast(null), 4000);
        fetchTickets(statusFilter);
      }
    } finally {
      setSending(false);
    }
  };

  const handleStatusChange = async (status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED') => {
    if (!selectedTicket) return;
    const res = await fetch('/api/admin/customer-service', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticketId: selectedTicket._id,
        action: 'update_status',
        status,
      }),
    });
    const json = await res.json();
    if (json.success && json.data?.ticket) {
      setTickets((prev) => prev.map((t) => (t._id === selectedTicket._id ? json.data.ticket : t)));
      fetchTickets(statusFilter);
    }
  };

  return (
    <AdminShell
      title="Customer Service & Open-Source LLM Desk"
      subtitle="All customer inquiries, stylist callbacks, and open-source LLM concierge responses stored in one place."
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => fetchTickets(statusFilter)}
          leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
        >
          Refresh Inbox
        </Button>
      }
    >
      <div className="space-y-6">
        {toast && (
          <div className="fixed top-4 right-4 z-50">
            <Toast type="success" message={toast} onClose={() => setToast(null)} />
          </div>
        )}

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E8E4] shadow-xs">
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-500">
              <span>Open Inquiries</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-[#1A1A2E] mt-2">{stats.open}</div>
            <p className="text-[11px] text-gray-500 mt-1">Awaiting concierge response</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E8E4] shadow-xs">
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-500">
              <span>In Progress</span>
              <MessageSquareHeart className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-[#1A1A2E] mt-2">{stats.inProgress}</div>
            <p className="text-[11px] text-gray-500 mt-1">Active customer conversations</p>
          </div>

          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E8E8E4] shadow-xs">
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-500">
              <span>Resolved Cases</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-bold text-emerald-700 mt-2">{stats.resolved}</div>
            <p className="text-[11px] text-gray-500 mt-1">Completed with client care</p>
          </div>

          <div className="bg-[#131921] text-white p-4 sm:p-5 rounded-2xl border border-[#232F3E] shadow-xs">
            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-[#F3A847]">
              <span>Open-Source LLM</span>
              <Bot className="w-4 h-4 text-[#F3A847]" />
            </div>
            <div className="text-sm font-bold mt-2">Mistral / Llama / Qwen</div>
            <p className="text-[11px] text-gray-300 mt-1">Auto-drafts warm, order-aware replies</p>
          </div>
        </div>

        {/* Main Split Inbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Ticket List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs flex flex-col">
            <div className="p-4 border-b border-[#E8E8E4] bg-[#FAFAF8] flex flex-wrap gap-1.5">
              {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    statusFilter === st ? 'bg-[#1A1A2E] text-white' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st === 'IN_PROGRESS' ? 'In Progress' : st.charAt(0) + st.slice(1).toLowerCase()}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#E8E8E4] max-h-[600px] overflow-y-auto">
              {tickets.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-500">
                  <p className="font-bold text-[#1A1A2E] mb-1">No customer service inquiries yet</p>
                  <p>Inquiries from the Storefront Contact page and Stylist Concierge modal will appear here automatically.</p>
                </div>
              ) : (
                tickets.map((t) => {
                  const isActive = selectedTicket?._id === t._id;
                  const displayName =
                    t.customerName ||
                    (t.userId?.firstName ? `${t.userId.firstName} ${t.userId.lastName || ''}`.trim() : 'Valued Client');
                  return (
                    <button
                      key={t._id}
                      onClick={() => handleSelectTicket(t)}
                      className={`w-full text-left p-4 hover:bg-[#FAFAF8] transition ${
                        isActive ? 'bg-[#FAFAF8] border-l-4 border-[#1A1A2E]' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[11px] font-bold text-blue-700">{t.ticketNumber}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            t.status === 'RESOLVED'
                              ? 'bg-emerald-50 text-emerald-700'
                              : t.status === 'IN_PROGRESS'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-[#1A1A2E] truncate">{t.subject}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5 flex items-center justify-between">
                        <span>{displayName}</span>
                        <span>{new Date(t.createdAt).toLocaleDateString('en-IN')}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Ticket Detail & Open-Source LLM Workspace */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E8E4] shadow-xs flex flex-col overflow-hidden">
            {!selectedTicket ? (
              <div className="p-12 text-center text-xs text-gray-500 my-auto">
                Select a customer inquiry on the left to view details and generate an Open-Source LLM reply.
              </div>
            ) : (
              <>
                <div className="p-5 border-b border-[#E8E8E4] bg-[#FAFAF8] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-blue-700">{selectedTicket.ticketNumber}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-white border border-[#E8E8E4] rounded font-semibold uppercase text-gray-600">
                        {selectedTicket.source.replace('_', ' ')}
                      </span>
                      {selectedTicket.aiModelUsed && (
                        <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-semibold flex items-center gap-1">
                          <Bot className="w-3 h-3" />
                          {selectedTicket.aiModelUsed}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-[#1A1A2E] mt-1">{selectedTicket.subject}</h3>
                    <div className="flex flex-wrap gap-3 text-[11px] text-gray-600 mt-1.5">
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                        {selectedTicket.customerName || 'Client'}
                      </span>
                      {(selectedTicket.customerEmail || selectedTicket.userId?.email) && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5 text-gray-400" />
                          {selectedTicket.customerEmail || selectedTicket.userId?.email}
                        </span>
                      )}
                      {selectedTicket.customerPhone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          {selectedTicket.customerPhone}
                        </span>
                      )}
                      {selectedTicket.orderNumber && (
                        <span className="flex items-center gap-1 font-mono font-semibold text-[#1A1A2E]">
                          <Package className="w-3.5 h-3.5 text-amber-600" />
                          #{selectedTicket.orderNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {selectedTicket.status !== 'RESOLVED' && (
                      <button
                        onClick={() => handleStatusChange('RESOLVED')}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>

                {/* Conversation History */}
                <div className="p-5 space-y-3 max-h-72 overflow-y-auto bg-white">
                  {selectedTicket.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'customer'
                          ? 'bg-[#FAFAF8] border border-[#E8E8E4] text-[#1A1A1A]'
                          : msg.sender === 'ai_agent'
                            ? 'bg-amber-50/70 border border-amber-200/80 text-[#1A1A2E]'
                            : 'bg-[#1A1A2E] text-white ml-6'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider opacity-75 mb-1">
                        <span>
                          {msg.sender === 'customer'
                            ? `Customer (${msg.senderName || 'Client'})`
                            : msg.sender === 'ai_agent'
                              ? `Open-Source LLM (${msg.senderName || 'AI'})`
                              : 'Support Concierge'}
                        </span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="whitespace-pre-line">{msg.message}</p>
                    </div>
                  ))}
                </div>

                {/* Open-Source LLM Reply Composer */}
                <div className="p-5 border-t border-[#E8E8E4] bg-[#FAFAF8] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-[#1A1A2E]">
                      Concierge Reply (Customer Email &amp; Ticket Thread)
                    </label>
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={generatingAi}
                      onClick={handleGenerateAiDraft}
                      leftIcon={<Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />}
                      className="border-[#E8C547] hover:bg-amber-50"
                    >
                      {generatingAi ? 'Drafting with Open-Source LLM...' : 'Draft with Open-Source LLM'}
                    </Button>
                  </div>

                  <Textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your reply or click 'Draft with Open-Source LLM' above..."
                  />

                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={sending || !replyText.trim()}
                      onClick={() => handleSendReply(false)}
                    >
                      Send &amp; Keep Open
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={sending}
                      disabled={!replyText.trim()}
                      onClick={() => handleSendReply(true)}
                      leftIcon={<Send className="w-3.5 h-3.5 text-[#E8C547]" />}
                    >
                      {sending ? 'Sending...' : 'Send Reply & Resolve'}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
