'use client';

import React, { useState, useEffect } from 'react';
import { ToggleLeft, ToggleRight, Sparkles, Check, Shield } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function FeatureFlagsAdminPage() {
  const [flags, setFlags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/feature-flags')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setFlags(data.data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleToggle = async (key: string, currentStatus: boolean) => {
    const updated = !currentStatus;
    setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, isEnabled: updated } : f)));

    await fetch('/api/admin/feature-flags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, isEnabled: updated }),
    });
  };

  return (
    <AdminShell
      title="Dynamic Feature Flag & A/B Engine"
      subtitle="Zero-downtime operational toggles for AI copilots, multi-currency engines, live shopping streams, and vendor portals."
    >
      <div className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Operational Feature Flags</h3>
            <p className="text-xs text-gray-500 mt-0.5">Changes propagate instantaneously across cluster nodes</p>
          </div>
          <span className="text-xs font-mono font-bold bg-emerald-50 text-[#2D7A5F] px-3 py-1 rounded-full border border-emerald-200">
            {flags.filter((f) => f.isEnabled).length} / {flags.length} Flags Active
          </span>
        </div>

        <div className="divide-y divide-[#E8E8E4]">
          {flags.map((flag) => (
            <div key={flag.key} className="p-5 flex items-center justify-between hover:bg-gray-50/60 transition">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-[#1A1A2E]">{flag.key}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      flag.category === 'ai'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : flag.category === 'marketing'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : flag.category === 'logistics'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-[#2D7A5F] border border-emerald-200'
                    }`}
                  >
                    {flag.category}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{flag.description}</p>
              </div>

              <button
                onClick={() => handleToggle(flag.key, flag.isEnabled)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  flag.isEnabled
                    ? 'bg-[#1A1A2E] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-400 hover:text-black'
                }`}
              >
                {flag.isEnabled ? <ToggleRight className="w-5 h-5 text-[#E8C547]" /> : <ToggleLeft className="w-5 h-5" />}
                <span>{flag.isEnabled ? 'Enabled' : 'Disabled'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
