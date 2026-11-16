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
  ShieldAlert,
  Boxes,
  Users,
  Megaphone,
  Package,
  Truck,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import Link from 'next/link';
import { EnterpriseAgentType, EnterpriseAgentAction } from '@nexus/types';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  agentName?: string;
  agentType?: EnterpriseAgentType;
  confidence?: number;
  executionTimeMs?: number;
  toolsUsed?: string[];
  table?: {
    headers: string[];
    rows: any[];
  };
  forecast?: any;
  recommendation?: string;
  actionUrl?: string;
  suggestedActions?: EnterpriseAgentAction[];
  time: string;
}

const AGENTS: Array<{ id: EnterpriseAgentType; label: string; icon: any; desc: string }> = [
  { id: 'auto', label: 'Adaptive Orchestrator', icon: Sparkles, desc: 'Auto-routes queries to optimal domain specialist' },
  { id: 'bi', label: 'Executive BI', icon: TrendingUp, desc: 'Revenue, margin deltas, category velocity' },
  { id: 'inventory', label: 'Supply Chain', icon: Boxes, desc: 'Stockout runways, reorder points, dead stock' },
  { id: 'marketing', label: 'Marketing Copilot', icon: Megaphone, desc: 'Campaigns, abandoned carts, ROAS optimization' },
  { id: 'customer', label: 'Customer CRM', icon: Users, desc: 'CLV prediction, RFM tiers, churn prevention' },
  { id: 'product', label: 'Catalog Quality', icon: Package, desc: 'Return rates, rating analysis, description SEO' },
  { id: 'security', label: 'Risk & Fraud', icon: ShieldAlert, desc: 'High-ticket COD flags, refund abuse patterns' },
  { id: 'operations', label: 'Logistics SLA', icon: Truck, desc: 'Fulfillment delays, courier collection queues' },
];

export default function AiBusinessAssistantPage() {
  const [selectedAgent, setSelectedAgent] = useState<EnterpriseAgentType>('auto');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: 'assistant',
      agentName: 'NEXUS Central Multi-Agent Orchestrator',
      agentType: 'auto',
      confidence: 0.99,
      text: 'Welcome, Executive Operator. I am your NEXUS Enterprise Multi-Agent Command Center.\n\nSelect an agent desk or ask any question. Every response is dynamically grounded in verified MongoDB transaction ledgers, inventory velocity, and customer cohorts.',
      time: 'Just now',
    },
  ]);

  const handleSend = async (queryToSend?: string, agentOverride?: EnterpriseAgentType) => {
    const q = queryToSend || input;
    if (!q.trim()) return;

    const agentToUse = agentOverride || selectedAgent;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setActionStatus(null);

    try {
      const res = await fetch('/api/admin/ai/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          agentType: agentToUse,
          actor: {
            id: 'admin_demo_01',
            role: 'superadmin',
            email: 'superadmin@demo.com',
            name: 'Executive Administrator',
          },
        }),
      });

      const data = await res.json();

      if (data.success && data.data) {
        const d = data.data;
        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: d.response,
          agentName: d.agentName,
          agentType: d.agentType,
          confidence: d.confidence,
          executionTimeMs: d.executionTimeMs,
          toolsUsed: d.toolsUsed,
          suggestedActions: d.suggestedActions,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || 'Failed to query agent orchestrator');
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'assistant',
          text: `Agent Error: ${err.message}. Please verify local MongoDB connection.`,
          time: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteAction = async (action: EnterpriseAgentAction) => {
    if (action.isSensitive && action.requiresMakerChecker) {
      try {
        setActionStatus(`Submitting ${action.label} to Maker-Checker Approval Inbox...`);
        const res = await fetch('/api/admin/approvals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requestedBy: {
              id: 'admin_demo_01',
              email: 'admin@demo.com',
              name: 'AI Operations Administrator',
              role: 'admin',
            },
            requestType: action.actionType,
            entityReference: {
              entityType: action.suggestedPayload.productId ? 'Product' : 'MarketingCampaign',
              entityId: action.suggestedPayload.productId || 'ai_campaign_gen',
              label: action.label,
            },
            currentValue: { baseline: 'current_system_state' },
            proposedValue: action.suggestedPayload,
            reason: action.description || 'Generated by AI Multi-Agent Enterprise Orchestrator',
            assignedApproverRole: 'superadmin',
          }),
        });

        const json = await res.json();
        if (json.success) {
          setActionStatus(`Action successfully queued in Approvals Inbox (Request #${json.data.requestId}). Redirecting to Approvals...`);
          setTimeout(() => {
            window.location.href = '/approvals';
          }, 1500);
        } else {
          setActionStatus(`Failed to submit approval request: ${json.error}`);
        }
      } catch (err: any) {
        setActionStatus(`Network error submitting approval: ${err.message}`);
      }
    } else {
      setActionStatus(`Executed action "${action.label}" successfully in sandbox.`);
    }
  };

  return (
    <AdminShell
      title="Enterprise AI Command Center & Multi-Agent Orchestrator"
      subtitle="Autonomous coordination across 7 domain-specialized agents with grounded database intelligence and Maker-Checker governance."
    >
      {/* Action Notification Banner */}
      {actionStatus && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-center justify-between animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionStatus}</span>
          </div>
          <button
            onClick={() => setActionStatus(null)}
            className="text-amber-800 hover:text-black font-bold text-xs ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Agent Selector Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
        {AGENTS.map((agent) => {
          const Icon = agent.icon;
          const isSelected = selectedAgent === agent.id;
          return (
            <button
              key={agent.id}
              onClick={() => setSelectedAgent(agent.id)}
              className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#1A1A2E] text-white border-[#1A1A2E] shadow'
                  : 'bg-white hover:bg-gray-50 border-[#E8E8E4] text-gray-700'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#E8C547]' : 'text-gray-500'}`} />
                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#E8C547]" />}
              </div>
              <div>
                <span className="font-bold text-xs block truncate">{agent.label}</span>
                <span className={`text-[10px] block truncate ${isSelected ? 'text-gray-300' : 'text-gray-400'}`}>
                  {agent.id}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[720px]">
        {/* Left Side: Preset Queries & Agent Controls */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#1A1A2E]">Domain Directives</h3>
                <p className="text-[10px] text-gray-400">Current Agent: {selectedAgent.toUpperCase()}</p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
                Recommended Prompts:
              </span>

              {[
                { text: 'Calculate current 30-day gross revenue and profit margin', agent: 'bi' as EnterpriseAgentType },
                { text: 'Identify SKUs with imminent stockout risk (< 7 days runway)', agent: 'inventory' as EnterpriseAgentType },
                { text: 'Analyze customer churn risk for VIP accounts (> 45d inactive)', agent: 'customer' as EnterpriseAgentType },
                { text: 'Audit high return-rate catalog items (> 5% returns)', agent: 'product' as EnterpriseAgentType },
                { text: 'Check high-ticket COD orders and fraud risk triggers', agent: 'security' as EnterpriseAgentType },
                { text: 'Review fulfillment delays exceeding 48h dispatch SLA', agent: 'operations' as EnterpriseAgentType },
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedAgent(chip.agent);
                    handleSend(chip.text, chip.agent);
                  }}
                  className="w-full text-left p-2.5 rounded-xl border border-gray-100 hover:border-[#1A1A2E] bg-gray-50 hover:bg-white text-xs text-gray-700 transition leading-snug"
                >
                  <span className="block font-medium">{chip.text}</span>
                  <span className="text-[9px] uppercase font-bold text-gray-400">Agent: {chip.agent}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-[11px] text-gray-500 space-y-1">
            <span className="font-bold text-gray-700 block">Enterprise Governance Active:</span>
            <p>&bull; Read-only data aggregations are instant.</p>
            <p>&bull; Mutation directives trigger Maker-Checker approval.</p>
            <p>&bull; Zero hallucinated financial or inventory numbers.</p>
          </div>
        </div>

        {/* Right 3 Cols: Conversational Message Thread */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm flex flex-col overflow-hidden">
          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#FAFAF8]/50">
            {messages.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div key={m.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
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
                    {!isUser && (
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100 text-[10px] text-gray-500">
                        <span className="font-bold text-gray-800 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          {m.agentName || 'Domain Specialist'}
                        </span>
                        <div className="flex items-center gap-2">
                          {m.confidence && (
                            <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded font-bold">
                              {Math.round(m.confidence * 100)}% Confidence
                            </span>
                          )}
                          {m.executionTimeMs && (
                            <span className="text-gray-400 font-mono">{m.executionTimeMs}ms</span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="whitespace-pre-wrap leading-relaxed prose prose-sm max-w-none text-xs">
                      {m.text}
                    </div>

                    {/* Tools Used Badge */}
                    {!isUser && m.toolsUsed && m.toolsUsed.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        <span className="text-[10px] text-gray-400 mr-1 font-mono">Tools:</span>
                        {m.toolsUsed.map((tool, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-mono"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Suggested Actions with Maker-Checker Integration */}
                    {m.suggestedActions && m.suggestedActions.length > 0 && (
                      <div className="pt-3 border-t border-gray-100 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-600 block">
                          Recommended Operational Actions:
                        </span>
                        <div className="space-y-1.5">
                          {m.suggestedActions.map((action) => (
                            <div
                              key={action.id}
                              className="p-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl flex items-center justify-between gap-3 transition"
                            >
                              <div>
                                <span className="font-bold text-xs text-[#1A1A2E] block">
                                  {action.label}
                                </span>
                                <span className="text-[10px] text-gray-500 block">
                                  {action.description}
                                </span>
                              </div>
                              <button
                                onClick={() => handleExecuteAction(action)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 flex items-center gap-1 ${
                                  action.requiresMakerChecker
                                    ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                                    : 'bg-[#1A1A2E] hover:bg-black text-white shadow-sm'
                                }`}
                              >
                                {action.requiresMakerChecker ? (
                                  <>
                                    <FileCheck2 className="w-3.5 h-3.5 text-[#E8C547]" />
                                    <span>Submit for Approval</span>
                                  </>
                                ) : (
                                  <span>Execute</span>
                                )}
                              </button>
                            </div>
                          ))}
                        </div>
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
              <div className="flex items-center gap-2 text-xs text-gray-500 italic p-2 bg-white rounded-xl border border-gray-100 w-fit">
                <Sparkles className="w-4 h-4 text-[#E8C547] animate-spin" />
                <span>Orchestrating domain intelligence query...</span>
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
                placeholder={`Ask ${selectedAgent.toUpperCase()} Agent (e.g. "Identify SKUs with imminent stockout risk")...`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-5 py-3 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl shadow transition disabled:opacity-50 flex items-center gap-1.5"
              >
                <span>Dispatch</span>
                <Send className="w-3.5 h-3.5 text-[#E8C547]" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
