'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Home, Tag, HelpCircle, ArrowRight, Package } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F1111] flex flex-col justify-between">
      <StoreHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center w-full flex-1 flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center mb-6 border border-amber-200 shadow-xs">
          <Package className="w-10 h-10 text-[#E29227]" />
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-[#E29227] mb-2 block">
          404 — Page Not Found
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#131921] mb-3">
          Looking for something on NEXUS?
        </h1>

        <p className="text-sm text-gray-600 max-w-lg mx-auto mb-8">
          We're sorry. The web address you entered is not a functioning page on our platform, or the item has been moved.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="w-full max-w-md flex items-center rounded-xl overflow-hidden border border-gray-300 shadow-sm bg-white mb-10">
          <input
            type="text"
            placeholder="Search our 20,000+ catalog..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-3 text-xs sm:text-sm text-[#0F1111] placeholder-gray-400 focus:outline-none"
          />
          <button
            type="submit"
            className="bg-[#F3A847] hover:bg-[#E29227] text-[#131921] px-5 py-3 text-xs font-bold transition flex items-center gap-1.5"
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
            <span>Search</span>
          </button>
        </form>

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl text-left">
          <Link
            href="/"
            className="p-3.5 bg-white border border-gray-200 rounded-xl hover:border-[#F3A847] transition group flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-gray-900 group-hover:text-[#E29227]">Home Page</p>
              <p className="text-[10px] text-gray-500">Back to store</p>
            </div>
            <Home className="w-4 h-4 text-gray-400 group-hover:text-[#E29227]" />
          </Link>

          <Link
            href="/products?dealsOnly=true"
            className="p-3.5 bg-white border border-gray-200 rounded-xl hover:border-[#F3A847] transition group flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-gray-900 group-hover:text-[#E29227]">Today's Deals</p>
              <p className="text-[10px] text-gray-500">Limited time offers</p>
            </div>
            <Tag className="w-4 h-4 text-gray-400 group-hover:text-[#E29227]" />
          </Link>

          <Link
            href="/products"
            className="p-3.5 bg-white border border-gray-200 rounded-xl hover:border-[#F3A847] transition group flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-gray-900 group-hover:text-[#E29227]">All Catalog</p>
              <p className="text-[10px] text-gray-500">20,000+ items</p>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#E29227]" />
          </Link>

          <Link
            href="/help"
            className="p-3.5 bg-white border border-gray-200 rounded-xl hover:border-[#F3A847] transition group flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-bold text-gray-900 group-hover:text-[#E29227]">Customer Care</p>
              <p className="text-[10px] text-gray-500">Help & FAQs</p>
            </div>
            <HelpCircle className="w-4 h-4 text-gray-400 group-hover:text-[#E29227]" />
          </Link>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
