'use client';

import React, { useState } from 'react';
import {
  HelpCircle,
  Play,
  Sparkles,
  Search,
  ChevronDown,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  Compass,
  ArrowRight,
  MessageCircle,
  PhoneCall,
  HeartHandshake,
} from 'lucide-react';
import WalkthroughTour from '@/components/onboarding/WalkthroughTour';
import TutorialVideoModal from '@/components/onboarding/TutorialVideoModal';
import HumanConciergeModal from '@/components/concierge/HumanConciergeModal';
import { HELP_ARTICLES } from '../../../../packages/services/src/modules/onboarding.data';

export default function HelpCenterPage() {
  const [search, setSearch] = useState('');
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const helpArticles = HELP_ARTICLES;

  const categories = ['ALL', 'Ordering & Checkout', 'Virtual Try-On', 'Shipping & Delivery', 'Returns & Refunds', 'Account & Security'];

  const filteredArticles = helpArticles.filter((art) => {
    const matchesCat = activeCategory === 'ALL' || art.category === activeCategory;
    const matchesSearch =
      !search.trim() ||
      art.question.toLowerCase().includes(search.toLowerCase()) ||
      art.answer.toLowerCase().includes(search.toLowerCase()) ||
      art.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#1A1A2E]/5 border border-[#1A1A2E]/10 rounded-full text-xs font-bold text-[#1A1A2E]">
            <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />
            <span>NEXUS HELP & CUSTOMER ONBOARDING</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-[#1A1A2E] tracking-tight">
            How can we guide you today?
          </h1>
          <p className="text-sm text-gray-500 max-w-xl mx-auto">
            Discover how to search 20,000+ products, use AI Virtual Try-On, place orders, and track your courier shipments.
          </p>

          {/* Search Box */}
          <div className="max-w-xl mx-auto relative mt-6">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search guides, return policies, try-on tips, tracking..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:border-[#1A1A2E] text-sm"
            />
          </div>
        </div>

        {/* Human Concierge Callout Strip */}
        <div className="bg-gradient-to-r from-[#1A1A2E] to-[#2B394A] text-white rounded-3xl p-6 sm:p-8 border border-white/10 shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center shrink-0 font-serif font-black text-xl shadow-md">
              💬
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-bold text-white">Prefer talking to a real person?</h3>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-medium">
                  Atelier Concierge Online
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-1 max-w-lg leading-relaxed">
                No automated phone trees or endless bots. Connect directly with our Bengaluru styling and client care desk for sizing, alterations, or custom requests.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <a
              href="https://wa.me/919876543210?text=Hello%20NEXUS%20Care,%20I%20would%20like%20to%20speak%20with%20a%20human%20concierge."
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold transition flex items-center gap-2 shadow-sm"
            >
              <span>WhatsApp Concierge</span>
            </a>
            <button
              onClick={() => setConciergeModalOpen(true)}
              className="px-4 py-2.5 bg-[#E8C547] hover:bg-amber-400 text-[#1A1A2E] rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <span>Request Phone Callback</span>
            </button>
          </div>
        </div>

        {/* Guided Walkthrough & Video Callout Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: 10-Step Interactive Tour */}
          <div className="p-6 bg-gradient-to-br from-[#1A1A2E] via-[#24243A] to-[#1A1A2E] text-white rounded-3xl border border-white/10 shadow-xl flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
                <Compass className="w-5 h-5 fill-[#1A1A2E]" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">
                Interactive 10-Step Guided Tour
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Take our guided walkthrough explaining registration, category browsing, Amazon filters, size selection, and courier tracking step-by-step.
              </p>
            </div>
            <button
              onClick={() => setIsTourOpen(true)}
              className="w-full py-3 bg-[#E8C547] hover:bg-amber-400 text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
            >
              <span>Launch 10-Step Tour</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: Tutorial Video Walkthrough */}
          <div className="p-6 bg-white rounded-3xl border border-[#E8E8E4] shadow-sm flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center font-bold">
                <Play className="w-5 h-5 fill-amber-700 ml-0.5" />
              </div>
              <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">
                Quick-Start Tutorial Video
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Watch our short 2-minute video overview showing you how to discover deals, try on garments in AI Fit Studio, and manage your account.
              </p>
            </div>
            <button
              onClick={() => setIsVideoOpen(true)}
              className="w-full py-3 bg-[#1A1A2E] hover:bg-black text-[#E8C547] font-bold rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-[#E8C547]" />
              <span>Watch Video Walkthrough</span>
            </button>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex flex-wrap gap-2 justify-center pt-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                activeCategory === cat
                  ? 'bg-[#1A1A2E] text-white border-[#1A1A2E] shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-black'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Frequently Asked Questions Accordion */}
        <div className="bg-white rounded-3xl border border-[#E8E8E4] p-6 sm:p-8 shadow-sm space-y-4">
          <h3 className="font-serif text-xl font-bold text-[#1A1A2E] border-b border-gray-100 pb-4">
            Frequently Asked Questions & Detailed Answers
          </h3>

          <div className="space-y-3 pt-2">
            {filteredArticles.length > 0 ? (
              filteredArticles.map((art, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-gray-200 overflow-hidden transition"
                >
                  <button
                    onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-4 bg-gray-50/50 hover:bg-gray-100/50 transition font-bold text-xs sm:text-sm text-[#1A1A2E]"
                  >
                    <span>{art.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 transition-transform ${
                        expandedIndex === idx ? 'rotate-180 text-black' : ''
                      }`}
                    />
                  </button>
                  {expandedIndex === idx && (
                    <div className="p-4 bg-white text-xs text-gray-600 leading-relaxed border-t border-gray-100 space-y-3 animate-in fade-in">
                      <p>{art.answer}</p>
                      {art.relatedVideoUrl && (
                        <button
                          onClick={() => setIsVideoOpen(true)}
                          className="text-[#1A1A2E] font-bold underline flex items-center gap-1.5 hover:text-[#E8C547]"
                        >
                          <Play className="w-3 h-3 fill-[#1A1A2E]" />
                          <span>Watch video for this step</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-400 text-xs">
                No matching articles found for "{search}". Try searching another keyword.
              </div>
            )}
          </div>
        </div>

        {/* Need More Assistance Banner */}
        <div className="p-6 bg-amber-50/70 border border-amber-200 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <h4 className="font-bold text-sm text-amber-950">Still need help with your order or account?</h4>
            <p className="text-xs text-amber-900/80">Our customer care and fulfillment desks are available 24/7.</p>
          </div>
          <a
            href="/contact"
            className="px-5 py-2.5 bg-[#1A1A2E] text-[#E8C547] rounded-xl text-xs font-bold hover:bg-black transition flex items-center gap-2 shrink-0 shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Contact Customer Support</span>
          </a>
        </div>
      </div>

      {/* Guided Walkthrough Modal */}
      <WalkthroughTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onOpenVideo={() => {
          setIsTourOpen(false);
          setIsVideoOpen(true);
        }}
      />

      {/* Tutorial Video Modal */}
      <TutorialVideoModal
        isOpen={isVideoOpen}
        onClose={() => setIsVideoOpen(false)}
      />

      {/* Human Concierge Modal */}
      <HumanConciergeModal
        isOpen={conciergeModalOpen}
        onClose={() => setConciergeModalOpen(false)}
      />
    </div>
  );
}
