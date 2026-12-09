'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  ShoppingBag,
  Store,
  ShieldCheck,
  Package,
  Layers,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface Chapter {
  id: string;
  title: string;
  duration: string;
  persona: string;
  description: string;
  keySteps: string[];
  visualHighlights: {
    heading: string;
    subheading: string;
    badges: string[];
    terminalLogs: string[];
  };
}

const CHAPTERS: Chapter[] = [
  {
    id: 'ch1',
    title: '1. Storefront & Amazon-Style Discovery',
    duration: '01:45',
    persona: 'Customer (customer@demo.com)',
    description:
      'Explore customer discovery with faceted filters, dynamic price brackets, star ratings, and real-time URL query synchronization.',
    keySteps: [
      'Navigate to Storefront Catalog (/products or /search)',
      'Apply Brand & Category filters on the sticky Amazon sidebar',
      'Adjust INR price slider (min/max brackets)',
      'Observe instantaneous results update without full page reloads',
    ],
    visualHighlights: {
      heading: 'Amazon-Style Faceted Navigation & Search',
      subheading: 'Single indexed pass aggregation across 10,000+ SKUs with INR pricing',
      badges: ['Indexed Aggregation', 'URL State Sync', 'Instant Search'],
      terminalLogs: [
        'GET /api/products?brands=Trends,Nexus&minPrice=49900&maxPrice=299900',
        'Aggregating $facet: products (paginated) + brands + categories + priceBounds',
        '200 OK — Rendered 24 products in 32ms',
      ],
    },
  },
  {
    id: 'ch2',
    title: '2. AI Virtual Try-On Studio',
    duration: '02:10',
    persona: 'Customer (customer@demo.com)',
    description:
      'Experience photorealistic neural try-on with customer identity preservation, natural neck alignment, and size-specific drape.',
    keySteps: [
      'Select any wearable apparel (T-Shirt, Blazer, Oxford Shirt)',
      'Click "Virtual Try-On" to launch the 3-panel Fit Studio',
      'Upload a front-facing customer photograph',
      'Observe 6 honest generation stages and split-slider comparison',
    ],
    visualHighlights: {
      heading: 'Photorealistic Identity-Preserving Neural Fit',
      subheading: 'Base customer photo uncropped with tailored torso drape (zero face-box cutouts)',
      badges: ['Uncropped Identity', 'Torso Garment Draping', 'Zero Box Cutouts'],
      terminalLogs: [
        'POST /api/try-on/generate — Product: Classic Cotton T-Shirt, Size: M',
        'STAGE 1: Pose boundaries registered & user photo anchored as base',
        'STAGE 4: Atelier neural fabric geometry sculpted over torso',
        '200 OK — Try-on composite generated in 312ms (OpenSourceFluxTryOnProvider)',
      ],
    },
  },
  {
    id: 'ch3',
    title: '3. Platform Owner Command Center (Nexus)',
    duration: '02:30',
    persona: 'Platform Super Admin (superadmin@demo.com)',
    description:
      'Manage multiple brand tenants, onboard new retailers, configure subscriptions, and review marketplace publications.',
    keySteps: [
      'Log into Nexus Operations Admin (/admin)',
      'Open Multi-Tenant Console (/tenants) to view all brands',
      'Click "Onboard New Tenant" to provision a brand workspace',
      'Review pending marketplace product publications in Approvals',
    ],
    visualHighlights: {
      heading: 'Nexus Platform Owner Multi-Tenant Administration',
      subheading: 'Global oversight across all brand tenants with strict isolation enforcement',
      badges: ['Multi-Tenant Onboarding', 'Subscription Tiers', 'Marketplace Gate'],
      terminalLogs: [
        'POST /api/admin/tenants — Onboard brand: Trends Fashion Retail (tenantId: trends)',
        'Provisioned TenantSettings, default roles, and subscription tier: ENTERPRISE',
        'Bootstrapped Tenant Owner account: trends.owner@demo.com',
      ],
    },
  },
  {
    id: 'ch4',
    title: '4. Brand Tenant Workspace (Trends Seller Central)',
    duration: '02:15',
    persona: 'Tenant Owner (trends.owner@demo.com)',
    description:
      'Operate brand-specific catalog, warehouse stock thresholds, CSV bulk upload, and customer order fulfillment.',
    keySteps: [
      'Log in as trends.owner@demo.com (Password: Trends@123)',
      'Verify Trends custom branding (Navy/Orange theme & store identity)',
      'Manage Trends-isolated products, stock adjustments, and orders',
      'Submit new apparel for Nexus marketplace publication approval',
    ],
    visualHighlights: {
      heading: 'Trends Brand-Isolated Management Workspace',
      subheading: 'Custom branded Seller Central with scoped products, inventory, and orders',
      badges: ['Brand-Isolated Catalog', 'Bulk CSV Upload', 'Warehouse Alerts'],
      terminalLogs: [
        'GET /api/admin/tenants/trends/dashboard',
        'Scoping query: { tenantId: "trends" } -> 3 products, 1 order, ₹2,013.76 revenue',
        'Tenant data strictly isolated from Nexus private records and other brands',
      ],
    },
  },
  {
    id: 'ch5',
    title: '5. Dynamic RBAC & Cross-Tenant Security',
    duration: '01:50',
    persona: 'Product Manager (trends.product@demo.com)',
    description:
      'Observe dynamic UI adaptation and backend security blocking unauthorized actions and cross-tenant tampering.',
    keySteps: [
      'Log in as trends.product@demo.com',
      'Notice sidebar dynamically hides financial, tenant, and user settings',
      'Attempt cross-tenant API request to verify 403 Forbidden response',
      'Verify all modifications are logged in immutable TenantAuditLog',
    ],
    visualHighlights: {
      heading: 'Dynamic RBAC & Cryptographic Tenant Isolation',
      subheading: 'Menu items dynamically rendered by permission; backend enforces 403 on tampering',
      badges: ['Dynamic Navigation', 'Backend 403 Enforcement', 'Immutable Audit'],
      terminalLogs: [
        'GET /api/admin/tenants/nexus/dashboard as trends.product@demo.com',
        '403 Forbidden: Tenant isolation violation. Cannot access tenant nexus',
        'Audit logged: RESOURCE_ACCESS_BLOCKED by trends.product@demo.com',
      ],
    },
  },
];

export function PlatformWalkthroughVideo() {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [playbackProgress, setPlaybackProgress] = useState(35); // simulated percent
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5>(1);

  const activeChapter = CHAPTERS[activeChapterIndex];

  // Auto-progress simulation
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setPlaybackProgress((prev) => {
        if (prev >= 98) {
          // loop or go to next chapter
          return 0;
        }
        return prev + 1 * playbackSpeed;
      });
    }, 400);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  const selectChapter = (index: number) => {
    setActiveChapterIndex(index);
    setPlaybackProgress(0);
    setIsPlaying(true);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E8E8E4] shadow-sm overflow-hidden space-y-0">
      {/* Header Bar */}
      <div className="px-6 py-4 bg-[#1A1A2E] text-white flex items-center justify-between border-b border-[#2A2A42]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
            <Play className="w-4 h-4 fill-[#1A1A2E]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm text-white tracking-wide">
                Platform Walkthrough & Video Demonstration Studio
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8C547] text-[#1A1A2E]">
                Full HD 1080p
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              Complete visual operational guide for Storefront, AI Fit Studio, and Multi-Tenant Admin Console
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition"
            title={isMuted ? 'Unmute Audio Commentary' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-mono">
            {[1, 1.25, 1.5].map((spd) => (
              <button
                key={spd}
                onClick={() => setPlaybackSpeed(spd as any)}
                className={`px-2 py-1 rounded transition ${
                  playbackSpeed === spd ? 'bg-[#E8C547] text-[#1A1A2E] font-bold' : 'text-gray-300'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Player Screen + Chapter Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#0F1016]">
        {/* ============================================================ */}
        {/* VIDEO DISPLAY CANVAS (8 Cols)                                */}
        {/* ============================================================ */}
        <div className="lg:col-span-8 p-6 flex flex-col justify-between relative min-h-[420px] bg-gradient-to-b from-[#12131C] to-[#0A0A0F] text-white">
          {/* Top Video Overlay Bar */}
          <div className="flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-mono font-bold text-gray-300 uppercase tracking-widest">
                CHAPTER {activeChapterIndex + 1} OF 5 &bull; {activeChapter.duration}
              </span>
            </div>
            <div className="px-2.5 py-1 rounded-md bg-black/60 backdrop-blur border border-white/10 text-[11px] font-mono text-[#E8C547]">
              Persona: {activeChapter.persona}
            </div>
          </div>

          {/* Central Simulated Frame */}
          <div className="my-auto py-6 space-y-5">
            <div className="space-y-2 text-center max-w-xl mx-auto">
              <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-[#E8C547]/20 text-[#E8C547] border border-[#E8C547]/30 uppercase tracking-wider inline-block">
                Live Video Simulation
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                {activeChapter.visualHighlights.heading}
              </h2>
              <p className="text-xs text-gray-300 leading-relaxed">
                {activeChapter.visualHighlights.subheading}
              </p>
            </div>

            {/* Badges Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {activeChapter.visualHighlights.badges.map((b) => (
                <span
                  key={b}
                  className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-semibold text-gray-200"
                >
                  ✓ {b}
                </span>
              ))}
            </div>

            {/* Simulated Live Terminal Telemetry Output */}
            <div className="max-w-xl mx-auto bg-black/80 rounded-xl border border-white/10 p-3.5 font-mono text-[11px] text-emerald-400 space-y-1 shadow-2xl">
              <div className="text-[10px] text-gray-400 border-b border-white/10 pb-1 flex justify-between">
                <span>[NEXUS BACKEND TELEMETRY ENGINE]</span>
                <span className="text-gray-400">STATUS: 200 OK</span>
              </div>
              {activeChapter.visualHighlights.terminalLogs.map((log, i) => (
                <div key={i} className="truncate">
                  <span className="text-gray-400">&gt;</span> {log}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Player Controls */}
          <div className="space-y-3 z-10 pt-4 border-t border-white/10">
            {/* Progress Bar */}
            <div
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const pct = Math.min(Math.max((clickX / rect.width) * 100, 0), 100);
                setPlaybackProgress(pct);
              }}
              className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden cursor-pointer relative"
            >
              <div
                className="bg-[#E8C547] h-full transition-all duration-300 rounded-full"
                style={{ width: `${playbackProgress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-gray-300">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-7 h-7 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold hover:bg-amber-400 transition"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 fill-[#1A1A2E]" /> : <Play className="w-3.5 h-3.5 fill-[#1A1A2E]" />}
                </button>
                <button
                  onClick={() => setPlaybackProgress(0)}
                  className="p-1.5 hover:text-white transition"
                  title="Replay Chapter"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <span className="font-mono text-[11px] text-gray-400">
                  {Math.floor((playbackProgress / 100) * 105)}s / {activeChapter.duration}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-gray-400 hidden sm:inline">
                  Chapter: {activeChapter.title}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* CHAPTER NAVIGATION SIDEBAR (4 Cols)                          */}
        {/* ============================================================ */}
        <div className="lg:col-span-4 p-5 bg-[#14151F] border-l border-[#242634] space-y-3 overflow-y-auto max-h-[480px]">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
              Interactive Chapters
            </span>
            <span className="text-[10px] text-[#E8C547] font-mono font-bold">5 Guides</span>
          </div>

          <div className="space-y-2">
            {CHAPTERS.map((ch, idx) => {
              const isSelected = idx === activeChapterIndex;
              return (
                <div
                  key={ch.id}
                  onClick={() => selectChapter(idx)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer text-left space-y-1.5 ${
                    isSelected
                      ? 'bg-[#E8C547]/10 border-[#E8C547] shadow-sm'
                      : 'bg-white/5 border-white/5 hover:bg-white/10 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${
                        isSelected ? 'text-[#E8C547]' : 'text-white'
                      }`}
                    >
                      {ch.title}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">{ch.duration}</span>
                  </div>

                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                    {ch.description}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-gray-400 font-mono">
                      {ch.persona.split(' ')[0]}
                    </span>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-[#E8C547] flex items-center gap-1">
                        <span>Now Playing</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chapter Steps & Direct Action Tray */}
      <div className="p-6 bg-[#FAFAF8] border-t border-[#E8E8E4] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Operational Steps for Active Chapter
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-700">
            {activeChapter.keySteps.map((step, idx) => (
              <span key={idx} className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-lg border border-[#E8E8E4]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{step}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={
              activeChapterIndex <= 1
                ? 'http://localhost:3000'
                : activeChapterIndex === 2
                ? '/tenants'
                : '/seller/dashboard'
            }
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
          >
            <span>Launch Feature</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
