'use client';

import React from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0F141C] text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-[#161F2B] border border-[#2B394A] rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 mx-auto bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-center mb-5">
            <AlertTriangle className="w-8 h-8 text-rose-400" />
          </div>

          <h1 className="text-2xl font-bold text-white mb-2 font-serif">
            System Initialization Error
          </h1>

          <p className="text-xs text-gray-300 mb-6 leading-relaxed">
            The core admin application layout encountered an unexpected initialization failure.
          </p>

          {error.message && (
            <div className="mb-6 p-3 bg-[#0E131A] rounded-xl text-left text-[11px] font-mono text-rose-300 border border-[#2B394A] truncate">
              {error.message}
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => reset()}
              className="px-5 py-2.5 bg-[#E8C547] hover:bg-[#D4AF37] text-[#1A1A2E] rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Initialization</span>
            </button>

            <button
              onClick={() => {
                if (typeof window !== 'undefined') window.location.href = '/';
              }}
              className="px-5 py-2.5 bg-[#1F2C3D] hover:bg-[#28384D] border border-[#3B4D63] text-white rounded-xl text-xs font-semibold transition flex items-center gap-2"
            >
              <Home className="w-4 h-4 text-gray-400" />
              <span>Console Home</span>
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
