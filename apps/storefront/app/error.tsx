'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home, HelpCircle } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled Storefront Exception:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F1111] flex flex-col justify-between">
      <StoreHeader />

      <main className="max-w-xl mx-auto px-4 py-16 text-center w-full flex-1 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-5 border border-red-200">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#131921] mb-2">
          Something went wrong
        </h1>

        <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
          We encountered an unexpected issue while rendering this page. Our engineering team has been notified.
        </p>

        {error.message && (
          <div className="mb-6 p-3 bg-gray-100 rounded-lg text-left text-[11px] font-mono text-gray-700 max-w-md w-full truncate border border-gray-200">
            {error.message}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/"
            className="px-5 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 rounded-xl text-xs font-semibold transition flex items-center gap-2"
          >
            <Home className="w-4 h-4 text-gray-500" />
            <span>Return to Store</span>
          </Link>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
