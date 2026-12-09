'use client';

import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  CheckCircle2,
  List,
  Search,
  ShoppingBag,
  Truck,
  Camera,
} from 'lucide-react';

interface Chapter {
  title: string;
  timestampSeconds: number;
  description: string;
}

interface TutorialVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl?: string;
  title?: string;
  chapters?: Chapter[];
}

const CHAPTER_SCENES = [
  {
    badge: 'CHAPTER 01 • DISCOVERY',
    heading: 'Explore Curated Luxury & Everyday Essentials',
    steps: [
      'Browse 20,000+ indexed products across 7 curated departments',
      'Use the top search bar or Visual Camera Search to find exact styles',
      'Switch currencies (INR, USD, EUR, GBP, AED) in real time',
    ],
    icon: ShoppingBag,
    accent: 'from-[#1A1A2E] via-[#232F3E] to-[#161F2B]',
  },
  {
    badge: 'CHAPTER 02 • SMART FILTERS',
    heading: 'Faceted Filtering & Instant Server Pagination',
    steps: [
      'Filter by Category, Brand, Customer Rating, and INR Price Brackets',
      'Sort by Featured, Price Low–High, or Top Customer Reviews',
      'Enjoy fast server-side pagination with instant query caching',
    ],
    icon: Search,
    accent: 'from-[#161F2B] via-[#1E293B] to-[#0F172A]',
  },
  {
    badge: 'CHAPTER 03 • AI FIT STUDIO',
    heading: 'Photorealistic AI Virtual Try-On Studio',
    steps: [
      'Click "AI Try-On" on any garment card or product detail page',
      'Upload a front-facing photo to preview realistic torso draping',
      'Compare 5 editorial angles with split-slider inspection',
    ],
    icon: Camera,
    accent: 'from-[#1A1A2E] via-[#2B1F3A] to-[#161F2B]',
  },
  {
    badge: 'CHAPTER 04 • CHECKOUT & TRACKING',
    heading: 'Razorpay Express Checkout & Live Tracking',
    steps: [
      'Verify PIN code serviceability & COD eligibility at checkout',
      'Pay securely via Razorpay (UPI, Cards, NetBanking) or Cash on Delivery',
      'Receive instant Gmail order confirmation & live Shiprocket tracking',
    ],
    icon: Truck,
    accent: 'from-[#131921] via-[#1A2E28] to-[#0F172A]',
  },
];

export function TutorialVideoModal({
  isOpen,
  onClose,
  title = 'Nexus Customer Onboarding Walkthrough',
  chapters = [
    { title: '1. Welcome & Homepage Discovery', timestampSeconds: 0, description: 'Navigating departments & trending collections.' },
    { title: '2. Faceted Filtering & Search', timestampSeconds: 35, description: 'Brand checkboxes and INR price sliders.' },
    { title: '3. AI Virtual Try-On Studio', timestampSeconds: 70, description: 'Photo upload and neural fit drape.' },
    { title: '4. Checkout & Courier Tracking', timestampSeconds: 120, description: 'Completing payment and order tracking.' },
  ],
}: TutorialVideoModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const duration = 165;
  const [playbackRate, setPlaybackRate] = useState(1);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  // Sync chapter index from currentTime
  useEffect(() => {
    for (let i = chapters.length - 1; i >= 0; i--) {
      if (currentTime >= chapters[i].timestampSeconds) {
        setActiveChapterIndex(i);
        break;
      }
    }
  }, [currentTime, chapters]);

  // Smooth interactive playback timer
  useEffect(() => {
    if (!isOpen || !isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + playbackRate;
        if (next >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, isPlaying, playbackRate, duration]);

  if (!isOpen) return null;

  const togglePlay = () => {
    if (currentTime >= duration) {
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const toggleMute = () => {
    setIsMuted((m) => !m);
  };

  const jumpToChapter = (chapter: Chapter, index: number) => {
    setCurrentTime(chapter.timestampSeconds);
    setActiveChapterIndex(index);
    setIsPlaying(true);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = Math.floor(secs % 60);
    return `${mins}:${remainder.toString().padStart(2, '0')}`;
  };

  const scene = CHAPTER_SCENES[activeChapterIndex % CHAPTER_SCENES.length];
  const SceneIcon = scene.icon;
  const chapterStart = chapters[activeChapterIndex]?.timestampSeconds ?? 0;
  const nextChapterStart = chapters[activeChapterIndex + 1]?.timestampSeconds ?? duration;
  const chapterSpan = Math.max(nextChapterStart - chapterStart, 1);
  const chapterProgress = Math.min(Math.max((currentTime - chapterStart) / chapterSpan, 0), 1);
  const highlightedStep = Math.min(Math.floor(chapterProgress * scene.steps.length), scene.steps.length - 1);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-[#1A1A2E] rounded-3xl border border-white/10 shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col text-white">
        {/* Modal Top Bar */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold shrink-0">
              <Play className="w-4 h-4 fill-[#1A1A2E]" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold tracking-tight text-white flex items-center gap-2 flex-wrap">
                <span>{title}</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#E8C547]/20 text-[#E8C547] border border-[#E8C547]/30">
                  HD GUIDED TOUR
                </span>
              </h3>
              <p className="text-[11px] text-gray-400">
                Interactive step-by-step Nexus storefront walkthrough
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
            aria-label="Close Walkthrough"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Stage & Chapters Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1">
          {/* Interactive Animated Walkthrough Stage (8 Cols) */}
          <div className={`lg:col-span-8 bg-gradient-to-br ${scene.accent} flex flex-col justify-between relative group min-h-[280px] sm:min-h-[360px]`}>
            {/* Animated Scene Content */}
            <div
              onClick={togglePlay}
              className="flex-1 p-6 sm:p-8 flex flex-col justify-center cursor-pointer relative overflow-hidden"
            >
              <div className="absolute -right-12 -top-12 w-56 h-56 bg-[#E8C547]/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="px-3 py-1 rounded-full bg-[#E8C547]/20 border border-[#E8C547]/40 text-[#E8C547] text-[10px] font-bold tracking-widest uppercase">
                    {scene.badge}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 font-semibold">
                    <span className={`w-2 h-2 rounded-full bg-emerald-400 ${isPlaying ? 'animate-ping' : ''}`} />
                    <span>{isPlaying ? 'Playing Scene' : 'Paused'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center shrink-0 shadow-lg">
                    <SceneIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg sm:text-2xl font-bold text-white leading-snug">
                      {scene.heading}
                    </h4>
                    <p className="text-xs text-gray-300 mt-1">
                      {chapters[activeChapterIndex]?.description}
                    </p>
                  </div>
                </div>

                {/* Animated Step Highlights */}
                <div className="space-y-2.5 pt-2">
                  {scene.steps.map((stepText, idx) => {
                    const isCurrent = idx === highlightedStep;
                    const isDone = idx < highlightedStep;
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border text-xs flex items-center gap-3 transition-all duration-300 ${
                          isCurrent
                            ? 'bg-white/15 border-[#E8C547] text-white shadow-md translate-x-1'
                            : isDone
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-100'
                              : 'bg-black/25 border-white/10 text-gray-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            isCurrent ? 'text-[#E8C547]' : isDone ? 'text-emerald-400' : 'text-gray-500'
                          }`}
                        />
                        <span className="leading-relaxed">{stepText}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Controls Bar */}
            <div className="p-3 bg-black/70 border-t border-white/10 flex items-center justify-between text-xs gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="p-1.5 hover:text-[#E8C547] transition"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                </button>
                <button
                  onClick={toggleMute}
                  className="p-1.5 hover:text-[#E8C547] transition"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-[#E8C547]" />}
                </button>
                <span className="font-mono text-[11px] text-gray-300">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              {/* Progress Slider */}
              <div className="flex-1 mx-2">
                <input
                  type="range"
                  min={0}
                  max={duration}
                  value={currentTime}
                  onChange={(e) => setCurrentTime(Number(e.target.value))}
                  className="w-full accent-[#E8C547] cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPlaybackRate((r) => (r === 1 ? 1.5 : r === 1.5 ? 2 : 1))}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold font-mono"
                >
                  {playbackRate}x
                </button>
              </div>
            </div>
          </div>

          {/* Chapters Sidebar (4 Cols) */}
          <div className="lg:col-span-4 p-5 bg-[#24243A] border-t lg:border-t-0 lg:border-l border-white/10 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E8C547]">
                <List className="w-3.5 h-3.5" />
                <span>Tutorial Chapters</span>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {chapters.map((ch, idx) => (
                  <button
                    key={idx}
                    onClick={() => jumpToChapter(ch, idx)}
                    className={`w-full text-left p-3 rounded-xl transition border flex flex-col gap-1 ${
                      activeChapterIndex === idx
                        ? 'bg-[#1A1A2E] border-[#E8C547] text-white shadow-md'
                        : 'bg-white/5 border-white/5 hover:border-white/20 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="truncate pr-2">{ch.title}</span>
                      <span className="text-[10px] font-mono text-gray-400">
                        {formatTime(ch.timestampSeconds)}
                      </span>
                    </div>
                    <span className="text-[11px] text-gray-400 line-clamp-1">
                      {ch.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Tips Box */}
            <div className="p-3 bg-black/40 rounded-xl border border-white/10 text-[11px] text-gray-300 space-y-1 mt-4">
              <div className="font-bold text-[#E8C547] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Client Tip</span>
              </div>
              <p>Click any chapter on the right to jump straight to that step, or pause anytime to test on the storefront.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TutorialVideoModal;
