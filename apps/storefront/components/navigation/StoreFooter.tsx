'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Mail,
  ArrowRight,
  CheckCircle2,
  Lock,
  Award,
} from 'lucide-react';

export default function StoreFooter() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    setTimeout(() => {
      setSubscribing(false);
      setSubscribed(true);
      setNewsletterEmail('');
    }, 600);
  };

  return (
    <footer className="bg-[#1A1A2E] text-white border-t border-[#2A2A42] mt-auto">
      {/* Brand Value Propositions Strip */}
      <div className="border-b border-[#2A2A42] py-8 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-[#E8C547]">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Complimentary Shipping</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">Express domestic dispatch on orders over ₹999</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-[#E8C547]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Master Tailor Concierge</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">Complimentary bespoke fit guidance & personal styling</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-[#E8C547]">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Bespoke Returns</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">Hassle-free 7-day doorstep collection & instant refunds</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-[#E8C547]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Certified Security</h4>
              <p className="text-[11px] text-gray-400 mt-0.5">256-bit encrypted checkout with Razorpay & UPI</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & Heritage (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <img
                src="/images/nexus-logo.jpg"
                alt="NEXUS"
                className="h-10 w-auto object-contain rounded"
              />
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Refined menswear, womenswear, and curated luxury accessories crafted for modern life. Combining Italian wool, artisanal leather, and modern AI shopping intelligence.
            </p>

            {/* Newsletter */}
            <div className="pt-2">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-[#E8C547] mb-2">
                Subscribe to The Privé Journal
              </h5>
              <p className="text-[11px] text-gray-400 mb-3">
                Receive invitations to private seasonal sales and new collection debuts.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Welcome to the circle. Check your inbox for your 10% welcome privilege.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#E8C547]"
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    className="px-4 py-2.5 bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E] rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <span>Join</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Column 2: Discover & Shop (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">Collections</h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link href="/shop" className="hover:text-[#E8C547] transition">
                  Shop All Garments
                </Link>
              </li>
              <li>
                <Link href="/shop?category=mens-clothing" className="hover:text-[#E8C547] transition">
                  Men's Tailoring
                </Link>
              </li>
              <li>
                <Link href="/shop?category=womens-clothing" className="hover:text-[#E8C547] transition">
                  Women's Knitwear
                </Link>
              </li>
              <li>
                <Link href="/shop?category=accessories" className="hover:text-[#E8C547] transition">
                  Leather & Accessories
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-[#E8C547] transition">
                  Seasonal Lookbook
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: AI Innovations (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-[#E8C547]">AI Studio</h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link href="/try-on" className="hover:text-white transition flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#E8C547]" />
                  <span>AI Virtual Try-On</span>
                </Link>
              </li>
              <li>
                <Link href="/outfit-builder" className="hover:text-white transition">
                  AI Outfit Builder
                </Link>
              </li>
              <li>
                <Link href="/live" className="hover:text-white transition">
                  Interactive Live Shows
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition">
                  Product Comparison
                </Link>
              </li>
              <li>
                <Link href="/account/rewards" className="hover:text-white transition">
                  Privé Club Rewards
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Client Care (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">Client Concierge</h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link href="/orders/track" className="hover:text-[#E8C547] transition">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#E8C547] transition">
                  Customer Portal
                </Link>
              </li>
              <li>
                <Link href="/notifications" className="hover:text-[#E8C547] transition">
                  Notification Centre
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#E8C547] transition">
                  Contact Concierge
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#E8C547] transition">
                  About Our Maison
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Legal & Trust (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h5 className="text-xs font-bold uppercase tracking-wider text-white">Governance</h5>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <Link href="/privacy-policy" className="hover:text-[#E8C547] transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#E8C547] transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <span className="text-gray-400">Authenticity Guarantee</span>
              </li>
              <li>
                <Link href="/design-system" className="hover:text-[#E8C547] transition flex items-center gap-1 font-semibold text-[#E8C547]">
                  <Sparkles className="w-3 h-3 text-[#E8C547]" />
                  <span>UI Design System</span>
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#E8C547] transition">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Payment Badges */}
        <div className="border-t border-[#2A2A42] mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} NEXUS Luxury Retail Ltd. All rights reserved. Handcrafted with precision.</p>

          <div className="flex items-center gap-3 text-[10px] text-gray-400 font-medium">
            <span className="px-2 py-1 bg-white/5 rounded border border-white/10">RAZORPAY</span>
            <span className="px-2 py-1 bg-white/5 rounded border border-white/10">UPI</span>
            <span className="px-2 py-1 bg-white/5 rounded border border-white/10">VISA</span>
            <span className="px-2 py-1 bg-white/5 rounded border border-white/10">MASTERCARD</span>
            <span className="px-2 py-1 bg-white/5 rounded border border-white/10">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
