'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, Eye, Trash2, ArrowLeft } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

export default function PrivacyPolicyPage() {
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
            Privacy & Data Protection Policy
          </h1>
          <p className="text-xs text-gray-500">
            Effective Date: November 16, 2026 | Last Updated: 2026 Sartorial Edition
          </p>
        </div>

        {/* Highlight Callout: AI Try-On Privacy */}
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-6 text-amber-950 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
            <ShieldCheck className="w-5 h-5 text-amber-700" />
            <span>Dedicated AI Virtual Try-On Privacy Guarantee</span>
          </div>
          <p className="text-xs text-amber-900/90 leading-relaxed">
            When using our AI Fit Studio, portraits uploaded for virtual try-on are encrypted with AES-256 and stored exclusively on a 24-hour automated TTL (Time-To-Live) cache. We do not extract biometric facial templates, we never sell your photographs, and customer imagery is strictly excluded from third-party foundation model training.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8 text-xs text-gray-700 leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              1. Information We Collect
            </h2>
            <p>
              NEXUS ("we", "our", or "us") collects personal data when you interact with our e-commerce platform, register an account, utilize our AI Try-On Studio, or finalize a transaction. Categories of personal data include:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
              <li>
                <strong>Identity & Contact Information:</strong> Full name, electronic mail address, mobile telephone number, and physical billing/shipping destination.
              </li>
              <li>
                <strong>Authentication Credentials:</strong> Argon2/bcrypt-hashed passkeys, email verification tokens, and session identifiers. We never store raw passwords.
              </li>
              <li>
                <strong>Transactional Details:</strong> Razorpay / UPI order IDs, invoice amounts, line items, and payment status. Sensitive card PAN data is processed directly by PCI-DSS Level 1 compliant gateways.
              </li>
              <li>
                <strong>Styling & Preference Data:</strong> Wishlist selections, size preferences, and fitting choices.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              2. Email Communications & Account Activation
            </h2>
            <p>
              We dispatch transactional communications via our verified email delivery infrastructure (Resend):
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-gray-600">
              <li>Cryptographically signed account activation links and verification codes.</li>
              <li>Order confirmation, courier tracking, and doorstep dispatch notifications.</li>
              <li>Password reset authorizations requested by the account owner.</li>
              <li>
                You may manage marketing dispatch preferences at any time within your{' '}
                <Link href="/account" className="text-[#1A1A2E] underline font-semibold">
                  Client Account Portal
                </Link>.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              3. Data Retention & Erasure
            </h2>
            <p>
              In compliance with the Digital Personal Data Protection (DPDP) Act 2023 and global privacy standards, you maintain the right to access, rectify, or request complete deletion of your customer record. To exercise right-to-be-forgotten, contact our Data Protection Officer at{' '}
              <a href="mailto:privacy@nexus-luxury.com" className="font-semibold text-[#1A1A2E] underline">
                privacy@nexus-luxury.com
              </a>.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">
              4. Cookies and Web Storage
            </h2>
            <p>
              We utilize essential HTTP-only cookies and local storage to preserve your shopping bag contents, active currency preferences, and secure JWT authentication tokens across browsing sessions.
            </p>
          </section>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
