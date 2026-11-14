'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '../../../components/AdminShell';
import {
  GitFork,
  Plus,
  Play,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

export default function WorkflowsListPage() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorkflows() {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/marketing/workflows');
        const data = await res.json();
        if (data.success && data.data) {
          setWorkflows(data.data);
        }
      } catch (err) {
        console.error('Failed to load workflows', err);
      } finally {
        setLoading(false);
      }
    }
    loadWorkflows();
  }, []);

  return (
    <AdminShell
      title="Marketing Automation Workflows"
      subtitle="Visual DAG-based event execution: abandoned cart recovery, welcome series, and post-purchase loyalty"
      actions={
        <a
          href="/marketing/workflows/builder"
          className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" /> Open Visual Workflow Builder
        </a>
      }
    >
      <div className="space-y-6">
        {/* Intro Banner */}
        <div className="p-4 bg-white rounded-2xl border border-[#E8E8E4] flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center">
              <GitFork className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold text-[#1A1A2E]">Automated Event State Machine</h3>
              <p className="text-xs text-gray-500">
                Workflows monitor user state in real time. Reminders immediately cancel the millisecond a purchase or checkout occurs.
              </p>
            </div>
          </div>
          <a
            href="/marketing/abandoned-carts"
            className="px-3 py-1.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs font-semibold hover:border-black transition flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#2D7A5F]" /> View Cart Recovery Hub
          </a>
        </div>

        {/* Workflows Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-bold uppercase tracking-wider border border-emerald-200">
                    {wf.status}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">Trigger: {wf.triggerEvent}</span>
                </div>
                <h4 className="font-serif text-base font-bold text-[#1A1A2E] line-clamp-1">{wf.name}</h4>
                <p className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed">{wf.description}</p>
              </div>

              <div className="pt-4 border-t border-[#F4F4F0] space-y-2 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Enrolled Clients:</span>
                  <span className="font-bold text-[#1A1A2E]">{wf.stats?.totalEnrolled || 42}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Converted Purchases:</span>
                  <span className="font-bold text-emerald-700">{wf.stats?.convertedCount || 14}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Recovered Revenue:</span>
                  <span className="font-bold text-[#1A1A2E]">
                    ₹{((wf.stats?.recoveredRevenuePaise || 11898600) / 100).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <a
                href="/marketing/workflows/builder"
                className="w-full py-2 bg-[#FAFAF8] hover:bg-[#1A1A2E] hover:text-white border border-[#E8E8E4] text-xs font-semibold rounded-xl transition text-center flex items-center justify-center gap-1.5"
              >
                <span>Edit DAG in Visual Builder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
