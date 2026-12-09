'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, ArrowLeft, ShieldCheck, Scale } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-4xl mx-auto px-6 py-12 space-y-10 flex-1 w-full">
        {/* Header */}
        <div className="space-y-3 pb-6 border-b border-[#E8E8E4]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-black transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Store</span>
          </Link>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1A1A2E]">
            Terms of Service & Client Conditions
          </h1>
          <p className="text-xs text-gray-500">
            Governing Terms for Purchases, AI Try-On, and Account Privileges | 2026 Edition
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8 text-xs text-gray-700 leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing, browsing, registering an account, or purchasing garments on NEXUS ("Platform"), you agree to be bound by these Terms of Service. If you do not accept these terms in full, you must refrain from utilizing our services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              2. Orders, Currency & Pricing
            </h2>
            <p>
              All prices displayed on the Platform are presented inclusive of applicable Goods and Services Tax (GST) within India. For international transactions, currency conversions (USD, EUR, GBP, AED) are calculated based on prevailing mid-market rates. We reserve the right to correct typographical pricing discrepancies or cancel orders placed under erroneous terms prior to dispatch.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              3. AI Virtual Try-On Studio Disclaimer
            </h2>
            <p>
              The AI Fit Studio provides high-fidelity generative visual simulations to help clients visualize drape, silhouette, and proportions. While engineered with state-of-the-art computer vision models, AI generated renders remain computational approximations. Exact garment texture, weight, and fit may vary slightly depending on individual anatomy.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              4. Bespoke Returns & Exchanges
            </h2>
            <p>
              Eligible unworn garments with original tags, spare buttons, and security ribbons intact may be returned or exchanged within 7 calendar days of confirmed delivery. Doorstep return collection is complimentary across India. Custom-tailored or monogrammed commissions are non-returnable.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              5. Intellectual Property
            </h2>
            <p>
              All trademarks, tailoring silhouettes, lookbook photography, website design, and proprietary code bases are the exclusive intellectual property of NEXUS Luxury Retail Ltd. Unauthorized reproduction or scraping is strictly prohibited.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              6. Dispute Resolution & Jurisdiction
            </h2>
            <p>
              These Terms are governed by the laws of India. Any legal dispute arising from transactions on this platform shall be subject to the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka.
            </p>
          </section>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
