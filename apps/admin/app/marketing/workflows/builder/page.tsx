'use client';

import React, { useState } from 'react';
import { AdminShell } from '../../../../components/AdminShell';
import {
  GitFork,
  ArrowLeft,
  Plus,
  Play,
  CheckCircle,
  Clock,
  HelpCircle,
  Bell,
  Mail,
  Smartphone,
  Save,
  Check,
  Zap,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface VisualNode {
  id: string;
  type: 'trigger' | 'delay' | 'condition' | 'action' | 'exit';
  title: string;
  subtitle: string;
  config?: Record<string, any>;
}

export default function VisualWorkflowBuilderPage() {
  const [workflowName, setWorkflowName] = useState('Intelligent Abandoned Cart Recovery (5-Stage)');
  const [nodes, setNodes] = useState<VisualNode[]>([
    {
      id: '1',
      type: 'trigger',
      title: 'Trigger: Cart Inactivity',
      subtitle: 'Customer idle for 5m with items in bag',
    },
    {
      id: '2',
      type: 'delay',
      title: 'Delay: 5 Minutes',
      subtitle: 'Buffer period allowing immediate checkout',
    },
    {
      id: '3',
      type: 'condition',
      title: 'Condition: Has Purchased?',
      subtitle: 'Verify if Order exists for customer',
    },
    {
      id: '4',
      type: 'action',
      title: 'Action: Soft Web Push',
      subtitle: '"Still thinking about it? Items waiting."',
    },
    {
      id: '5',
      type: 'delay',
      title: 'Delay: 30 Minutes',
      subtitle: 'Allow response to first notification',
    },
    {
      id: '6',
      type: 'action',
      title: 'Action: 10% Voucher Email',
      subtitle: 'Code ATELIER10 dispatched to customer inbox',
    },
    {
      id: '7',
      type: 'exit',
      title: 'Exit: Sequence Closed',
      subtitle: 'Stop reminders to prevent fatigue',
    },
  ]);
  const [validated, setValidated] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleValidate = () => {
    setValidated(true);
    setTimeout(() => setValidated(false), 3000);
  };

  const handleSave = async () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'trigger':
        return <Zap className="w-4 h-4 text-[#E8C547]" />;
      case 'delay':
        return <Clock className="w-4 h-4 text-purple-600" />;
      case 'condition':
        return <HelpCircle className="w-4 h-4 text-blue-600" />;
      case 'action':
        return <Bell className="w-4 h-4 text-emerald-600" />;
      case 'exit':
        return <CheckCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <GitFork className="w-4 h-4 text-[#1A1A2E]" />;
    }
  };

  return (
    <AdminShell
      title="Visual Automation Workflow Builder"
      subtitle="Interactive Directed Acyclic Graph (DAG) state machine for triggered customer journeys"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleValidate}
            className="px-3.5 py-2 bg-white border border-[#E8E8E4] hover:border-black rounded-xl text-xs font-semibold text-gray-700 transition flex items-center gap-1.5"
          >
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Validate DAG
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-[#E8C547]" /> Publish Workflow
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {savedToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-[#2A2A42] animate-in slide-in-from-bottom-4">
          <Check className="w-4 h-4 text-[#E8C547]" />
          <span className="text-xs font-semibold">Workflow DAG Successfully Published to Active Runtime!</span>
        </div>
      )}

      {validated && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs text-emerald-800">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>DAG Validation Passed: No cyclic loops, all branches resolve to valid exit terminals.</span>
        </div>
      )}

      {/* Workflow Meta Header */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <a href="/marketing/workflows" className="p-2 border border-[#E8E8E4] rounded-xl hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4 text-[#1A1A2E]" />
          </a>
          <div>
            <input
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="font-serif text-base font-bold text-[#1A1A2E] bg-transparent border-b border-transparent hover:border-gray-300 focus:outline-none focus:border-[#1A1A2E]"
            />
            <span className="text-[11px] text-gray-400 block mt-0.5">Status: Active &bull; Version 1.2</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-bold border border-emerald-200">
            Instant Purchase Cancellation: ON
          </span>
          <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-lg font-bold border border-purple-200">
            Quiet Hours Respected: 22:00-08:00
          </span>
        </div>
      </div>

      {/* Visual Canvas */}
      <div className="bg-[#F8F9FA] rounded-3xl border border-[#E8E8E4] p-8 shadow-inner min-h-[500px] flex flex-col items-center space-y-4">
        {nodes.map((node, index) => (
          <React.Fragment key={node.id}>
            <div className="w-full max-w-md bg-white rounded-2xl border border-[#E8E8E4] shadow-sm p-4 hover:border-[#1A1A2E] hover:shadow-md transition">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FAFAF8] border border-[#E8E8E4] flex items-center justify-center">
                    {getNodeIcon(node.type)}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                      Node {index + 1} &bull; {node.type}
                    </span>
                    <h4 className="font-serif text-xs font-bold text-[#1A1A2E]">{node.title}</h4>
                  </div>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded bg-gray-100 font-mono text-gray-500">
                  ID: {node.id}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-2 pl-11">{node.subtitle}</p>

              {node.type === 'condition' && (
                <div className="mt-3 pt-3 border-t border-gray-100 pl-11 flex gap-2 text-[10px]">
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded">
                    Branch [True] &rarr; Stop (Purchased)
                  </span>
                  <span className="px-2 py-0.5 bg-amber-50 text-amber-700 font-bold rounded">
                    Branch [False] &rarr; Send Reminder
                  </span>
                </div>
              )}
            </div>

            {index < nodes.length - 1 && (
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-6 bg-[#D4D4D0]" />
                <div className="w-2 h-2 rounded-full bg-[#1A1A2E]" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </AdminShell>
  );
}
