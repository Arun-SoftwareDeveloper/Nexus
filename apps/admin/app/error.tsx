'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  RotateCcw,
  LayoutDashboard,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  RefreshCw,
  HelpCircle,
  FileText,
} from 'lucide-react';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showStack, setShowStack] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Log exception for audit & telemetry
    console.error('[NEXUS ADMIN CONSOLE CRITICAL EXCEPTION]:', error);
  }, [error]);

  const handleCopyDiagnostics = () => {
    const diagnosticReport = [
      `Timestamp: ${new Date().toISOString()}`,
      `Error Message: ${error.message || 'Unknown Exception'}`,
      `Digest: ${error.digest || 'N/A'}`,
      `Stack Trace:`,
      error.stack || 'No stack trace available',
      `URL: ${typeof window !== 'undefined' ? window.location.href : 'SSR'}`,
      `User Agent: ${typeof navigator !== 'undefined' ? navigator.userAgent : 'N/A'}`,
    ].join('\n');

    navigator.clipboard.writeText(diagnosticReport).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    });
  };

  return (
    <div className="min-h-screen bg-[#0F141C] text-white flex flex-col justify-between p-4 sm:p-8 font-sans selection:bg-[#E8C547] selection:text-black">
      {/* Top Console Branding Bar */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between border-b border-[#232F3E] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-[#1A1A2E] to-[#2B394A] border border-[#E8C547]/40 rounded-xl flex items-center justify-center shadow-lg">
            <span className="font-serif font-black text-[#E8C547] text-base tracking-wider">N</span>
          </div>
          <div>
            <div className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
              <span>NEXUS</span>
              <span className="text-[10px] bg-[#E8C547]/20 text-[#E8C547] border border-[#E8C547]/30 px-1.5 py-0.2 rounded font-mono">
                ADMIN CONSOLE
              </span>
            </div>
            <p className="text-[10px] text-gray-400">Enterprise Operations & Governance Platform</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span>Telemetry Exception</span>
          </span>
        </div>
      </header>

      {/* Main Error Presentation Card */}
      <main className="max-w-2xl w-full mx-auto my-12 bg-[#161F2B] border border-[#2B394A] rounded-2xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative gold/rose ambient glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#E8C547]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center">
          <div className="w-16 h-16 mx-auto bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            <AlertTriangle className="w-8 h-8 text-rose-400" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3 tracking-tight font-serif">
            Operations Console Exception
          </h1>

          <p className="text-sm text-gray-300 leading-relaxed max-w-lg mx-auto mb-6">
            The admin console encountered an unexpected runtime exception while rendering this operational view.
            Platform data and background sync services remain securely intact.
          </p>

          {/* Error Message Box */}
          <div className="bg-[#0E131A] border border-[#2B394A] rounded-xl p-4 text-left mb-6 font-mono text-xs text-rose-300 break-words shadow-inner">
            <div className="flex items-center justify-between text-[11px] text-gray-400 mb-2 border-b border-[#232F3E] pb-2">
              <span className="font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Exception Trace
              </span>
              {error.digest && (
                <span className="text-[10px] text-gray-500">Digest: {error.digest}</span>
              )}
            </div>
            <p className="text-xs text-rose-200 font-medium">
              {error.message || 'An unhandled client or server exception was caught by the Admin Error Boundary.'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <button
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.location.reload();
                } else {
                  reset();
                }
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-[#E8C547] to-[#D4AF37] hover:from-[#F0D060] hover:to-[#E8C547] text-[#1A1A2E] font-bold rounded-xl text-xs transition-all shadow-lg flex items-center gap-2 active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry & Reload View</span>
            </button>

            <Link
              href="/"
              className="px-5 py-2.5 bg-[#1F2C3D] hover:bg-[#28384D] border border-[#3B4D63] text-white font-semibold rounded-xl text-xs transition flex items-center gap-2"
            >
              <LayoutDashboard className="w-4 h-4 text-[#E8C547]" />
              <span>Operations Command Centre</span>
            </Link>

            <button
              onClick={() => {
                if (typeof window !== 'undefined') window.location.reload();
              }}
              className="px-4 py-2.5 bg-[#0E131A] hover:bg-[#161F2B] border border-[#2B394A] text-gray-300 font-semibold rounded-xl text-xs transition flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Console</span>
            </button>
          </div>

          {/* Diagnostic Details Disclosure for Developers & Admins */}
          <div className="border-t border-[#232F3E] pt-4 text-left">
            <button
              onClick={() => setShowStack(!showStack)}
              className="w-full flex items-center justify-between text-xs text-gray-400 hover:text-white transition py-1"
            >
              <span className="flex items-center gap-1.5 font-medium">
                <FileText className="w-3.5 h-3.5 text-[#E8C547]" />
                <span>Diagnostic Logs & Stack Trace for Engineers</span>
              </span>
              {showStack ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showStack && (
              <div className="mt-3 bg-[#090D12] border border-[#232F3E] rounded-xl p-4 text-[11px] font-mono text-gray-300 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase text-gray-500 font-bold">Stack Trace</span>
                  <button
                    onClick={handleCopyDiagnostics}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#1A2634] hover:bg-[#233346] text-white rounded text-[10px] font-sans font-medium transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400 font-semibold">Report Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-gray-400" />
                        <span>Copy Diagnostic Report</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="overflow-x-auto whitespace-pre-wrap max-h-48 text-[10px] text-gray-400 leading-relaxed p-2 bg-[#05070A] rounded border border-gray-800">
                  {error.stack || 'No extended stack trace provided in production environment.'}
                </pre>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="max-w-4xl w-full mx-auto border-t border-[#232F3E] pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-2">
        <div className="flex items-center gap-2">
          <span>NEXUS Operations Suite v2.4</span>
          <span>&bull;</span>
          <span className="text-emerald-400">Database & APIs: Operational</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/settings" className="hover:text-gray-300 transition">System Settings</Link>
          <Link href="/audit-logs" className="hover:text-gray-300 transition">Audit Logs</Link>
          <Link href="http://localhost:3000" target="_blank" className="text-[#E8C547] hover:underline">
            Open Customer Storefront →
          </Link>
        </div>
      </footer>
    </div>
  );
}
