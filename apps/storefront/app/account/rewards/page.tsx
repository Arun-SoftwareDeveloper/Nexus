'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Crown,
  Award,
  Gift,
  Share2,
  Check,
  ArrowLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export default function RewardsClubPage() {
  const [copied, setCopied] = useState(false);
  const [account, setAccount] = useState({
    pointsBalance: 650,
    tier: 'silver',
    referralCode: 'NX-PRIYA88',
    referredCount: 3,
    history: [
      { points: 382, reason: 'Earned on Order NX-2026-0089', type: 'earn', date: '14 Nov 2026' },
      { points: 150, reason: 'Welcome to NEXUS Club bonus', type: 'earn', date: '12 Nov 2026' },
      { points: 100, reason: 'Friend Referral Bonus (Rahul V)', type: 'earn', date: '13 Nov 2026' },
    ],
  });

  const handleCopyReferral = () => {
    navigator.clipboard.writeText(`https://nexus-store.com/join?ref=${account.referralCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">
            NEXUS
          </Link>
          <Link href="/account" className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Account Profile</span>
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-[#1A1A2E] border border-amber-200/80 rounded-full text-xs font-semibold mb-2">
              <Crown className="w-3.5 h-3.5 text-[#E8C547]" />
              <span>NEXUS Privé Loyalty Club</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Membership & Rewards</h1>
            <p className="text-xs text-gray-500 mt-1">Earn points on every purchase, unlock exclusive drops, and share with peers.</p>
          </div>

          <div className="bg-[#1A1A2E] text-white p-5 rounded-3xl shadow-xl flex items-center gap-6 min-w-[280px]">
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-widest block">Available Points</span>
              <span className="text-3xl font-bold text-[#E8C547]">{account.pointsBalance}</span>
              <span className="text-[11px] text-gray-300 block mt-0.5">≈ ₹{(account.pointsBalance * 0.5).toFixed(0)} Checkout Value</span>
            </div>
            <div className="border-l border-[#2A2A42] pl-6">
              <span className="text-[10px] text-gray-400 uppercase tracking-widest block">Current Tier</span>
              <span className="text-lg font-bold uppercase tracking-wider block text-white capitalize">{account.tier}</span>
              <span className="text-[10px] text-emerald-400 font-semibold block">Active Perks</span>
            </div>
          </div>
        </div>

        {/* Tiers Roadmap */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { name: 'Bronze', threshold: '0 - 499 pts', perk: '5% Points Back', active: account.tier === 'bronze' },
            { name: 'Silver', threshold: '500 - 1,499 pts', perk: 'Free Express Air Shipping', active: account.tier === 'silver' },
            { name: 'Gold', threshold: '1,500 - 4,999 pts', perk: 'Priority Access to Drops', active: account.tier === 'gold' },
            { name: 'Platinum', threshold: '5,000+ pts', perk: 'Bespoke Concierge & Tailor', active: account.tier === 'platinum' },
          ].map((tier) => (
            <div
              key={tier.name}
              className={`p-5 rounded-2xl border transition ${
                tier.active
                  ? 'bg-white border-[#E8C547] shadow-md ring-2 ring-[#E8C547]/30'
                  : 'bg-white/60 border-[#E8E8E4] opacity-80'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-sm text-[#1A1A2E]">{tier.name}</span>
                {tier.active && (
                  <span className="px-2 py-0.5 bg-[#E8C547] text-[#1A1A2E] font-bold text-[9px] rounded-full uppercase">
                    You Are Here
                  </span>
                )}
              </div>
              <span className="text-[11px] text-gray-400 block font-mono">{tier.threshold}</span>
              <p className="text-xs font-medium text-gray-700 mt-3 pt-3 border-t border-gray-100">{tier.perk}</p>
            </div>
          ))}
        </div>

        {/* Referral Card */}
        <div className="bg-gradient-to-r from-[#1A1A2E] to-[#2A2A4E] text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <Gift className="w-5 h-5 text-[#E8C547]" />
              <span>Give ₹500, Get 200 Points</span>
            </h3>
            <p className="text-xs text-gray-300 max-w-lg">
              Share your referral code with friends. They receive ₹500 off their first purchase, and you earn 200 loyalty points upon delivery.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 p-1.5 rounded-2xl border border-white/20">
            <span className="font-mono font-bold text-sm px-3 text-[#E8C547]">{account.referralCode}</span>
            <button
              onClick={handleCopyReferral}
              className="px-4 py-2 bg-[#E8C547] hover:bg-white text-[#1A1A2E] font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-black" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Link' : 'Copy Link'}</span>
            </button>
          </div>
        </div>

        {/* Ledger History */}
        <div className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
            <h3 className="text-sm font-bold text-[#1A1A2E]">Points Activity Ledger</h3>
            <span className="text-xs text-gray-400">{account.history.length} transactions</span>
          </div>

          <div className="divide-y divide-[#E8E8E4] text-xs">
            {account.history.map((tx, idx) => (
              <div key={idx} className="p-4 flex justify-between items-center hover:bg-gray-50/80 transition">
                <div>
                  <div className="font-semibold text-gray-900">{tx.reason}</div>
                  <div className="text-[10px] text-gray-400 font-mono mt-0.5">{tx.date}</div>
                </div>
                <div className="font-bold text-sm text-[#2D7A5F]">
                  +{tx.points} pts
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
