'use client';

import React, { useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Table as TableIcon,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  HelpCircle,
  Clock,
  Layers,
} from 'lucide-react';
import Link from 'next/link';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  table?: {
    headers: string[];
    rows: any[];
  };
  forecast?: any;
  recommendation?: string;
  actionUrl?: string;
  time: string;
}

export default function AiBusinessAssistantPage() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: 'assistant',
      text: 'Welcome, Executive Operator. I am your NEXUS Business Intelligence Copilot. I query live MongoDB transactional records, inventory tables, and customer cohorts to deliver verified operational intelligence. How can I assist you?',
      time: 'Just now',
    },
  ]);

  const handleSend = async (queryToSend?: string) => {
    const q = queryToSend || input;
    if (!q.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/ai/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q }),
      });
      const data = await res.json();

      if (data.success && data.data) {
        const d = data.data;
        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: d.text,
          table: d.table,
          forecast: d.forecast,
          recommendation: d.recommendation,
          actionUrl: d.actionUrl,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || 'Failed to query BI engine');
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: `Query error: ${err.message}. Please check that the server is connected to MongoDB.`,
          time: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminShell
      title="AI Executive Business Copilot & Forecasting Agent"
      subtitle="Query authorized transactional ledgers, SKU replenishment velocity, and demand models using grounded natural-language queries."
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[720px]">
        {/* Left Side: Preset Executive Query Chips & Agent Context */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#1A1A2E]">Verified BI Queries</h3>
                <p className="text-[10px] text-gray-400">Strictly grounded in database records</p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                Sample Strategic Prompts:
              </span>

              {[
                'What were our top 5 products this month?',
                'Which products may go out of stock soon?',
                'What is our estimated revenue next month?',
                'Which customers have stopped purchasing?',
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip)}
                  className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-[#1A1A2E] bg-gray-50 hover:bg-white text-xs text-gray-700 transition leading-snug"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-[11px] text-gray-500 space-y-1">
            <span className="font-bold text-gray-700 block">Governance Rules:</span>
            <p>&bull; No hallucinated pricing, stocks, or margins.</p>
            <p>&bull; Sensitive updates require maker-checker approvals.</p>
            <p>&bull; Forecasting shows data coverage & confidence.</p>
          </div>
        </div>

        {/* Right 3 Cols: Conversational Message Thread */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-col overflow-hidden">
          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#FAFAF8]/50">
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-full bg-[#1A1A2E] text-white flex items-center justify-center shrink-0 text-xs font-bold shadow">
                      <Bot className="w-4 h-4 text-[#E8C547]" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-xs space-y-3 ${
                      isUser
                        ? 'bg-[#1A1A2E] text-white rounded-br-none shadow-sm'
                        : 'bg-white border border-[#E8E8E4] text-[#1A1A1A] rounded-bl-none shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>

                    {/* Table Render (if present) */}
                    {m.table && (
                      <div className="border border-gray-200 rounded-xl overflow-hidden mt-2 bg-white">
                        <table className="w-full text-left text-[11px]">
                          <thead className="bg-gray-50 border-b border-gray-200 font-bold uppercase text-gray-600">
                            <tr>
                              {m.table.headers.map((h, i) => (
                                <th key={i} className="py-2 px-3">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {m.table.rows.map((row: any, rIdx: number) => (
                              <tr key={rIdx} className="hover:bg-gray-50/50">
                                {Object.values(row).map((val: any, cIdx: number) => (
                                  <td key={cIdx} className="py-2 px-3 font-medium text-gray-800">
                                    {String(val)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Forecast Card (if present) */}
                    {m.forecast && (
                      <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl space-y-2 mt-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                            30-Day Predictive Projection
                          </span>
                          <span className="px-2 py-0.5 bg-emerald-200 text-emerald-900 text-[10px] font-bold rounded-full">
                            Confidence: {m.forecast.confidenceScore}
                          </span>
                        </div>
                        <div className="text-2xl font-extrabold text-emerald-950">
                          {m.forecast.formatted}
                        </div>
                        <div className="text-[11px] text-emerald-800 font-mono">
                          Expected Range: {m.forecast.range}
                        </div>
                        <p className="text-[11px] text-gray-600 mt-1 leading-snug">
                          {m.forecast.basis}
                        </p>
                      </div>
                    )}

                    {/* Actionable Recommendation (if present) */}
                    {m.recommendation && (
                      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                        <span className="text-gray-600">
                          <strong>Strategic Action:</strong> {m.recommendation}
                        </span>
                        {m.actionUrl && (
                          <Link
                            href={m.actionUrl}
                            className="text-[#1A1A2E] font-bold flex items-center gap-1 hover:underline ml-2 shrink-0"
                          >
                            <span>Open Desk</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                      </div>
                    )}

                    <div className="text-[10px] text-gray-400 text-right">{m.time}</div>
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 text-xs font-bold">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-gray-500 italic p-2">
                <Sparkles className="w-4 h-4 text-[#E8C547] animate-spin" />
                <span>Aggregating primary database records...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <div className="p-4 bg-white border-t border-[#E8E8E4]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Ask business intelligence questions (e.g. 'What were our top 5 products this month?')..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-5 py-3 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50 flex items-center gap-1.5"
              >
                <span>Query</span>
                <Send className="w-3.5 h-3.5 text-[#E8C547]" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
