'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Check,
  RefreshCw,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { AiOutfitRecommendation } from '@nexus/types';

const OCCASIONS = [
  'Executive Business Formal',
  'Gala & Black Tie',
  'Weekend Countryside',
  'Summer Destination Wedding',
  'Contemporary Smart Casual',
];

export default function OutfitBuilderPage() {
  const [selectedOccasion, setSelectedOccasion] = useState(OCCASIONS[0]);
  const [loading, setLoading] = useState(true);
  const [outfit, setOutfit] = useState<AiOutfitRecommendation | null>(null);
  const [addedToBag, setAddedToBag] = useState(false);

  const fetchOutfit = async (occ: string) => {
    setLoading(true);
    setAddedToBag(false);
    try {
      const res = await fetch(`/api/ai/outfit?occasion=${encodeURIComponent(occ)}`);
      const data = await res.json();
      if (data.success) {
        setOutfit(data.data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutfit(selectedOccasion);
  }, [selectedOccasion]);

  const handleAddAllToCart = () => {
    setAddedToBag(true);
    setTimeout(() => setAddedToBag(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">
            NEXUS
          </Link>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <Link href="/products" className="text-gray-500 hover:text-black">Catalog</Link>
            <Link href="/cart" className="hover:text-[#E8C547]">Bag</Link>
            <Link href="/account" className="hover:text-[#E8C547]">Account</Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-[#1A1A2E] border border-amber-200/80 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />
            <span>AI Sartorial Stylist</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1A2E]">
            Curated Outfit Builder
          </h1>
          <p className="text-xs text-gray-500">
            Select your occasion. Our algorithmic styling engine synthesizes harmonized textures, silhouettes, and color palettes from our master catalog.
          </p>
        </div>

        {/* Occasion Switcher */}
        <div className="flex flex-wrap justify-center gap-2">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              onClick={() => setSelectedOccasion(occ)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                selectedOccasion === occ
                  ? 'bg-[#1A1A2E] text-white shadow-sm'
                  : 'bg-white border border-[#E8E8E4] text-gray-700 hover:border-black'
              }`}
            >
              {occ}
            </button>
          ))}
        </div>

        {/* Outfit Preview */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl border border-[#E8E8E4] p-4 space-y-3">
                <div className="aspect-[3/4] bg-gray-200 rounded-2xl" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : outfit ? (
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-3xl border border-[#E8E8E4] shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#E8C547]">
                  {outfit.occasion}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Harmonized Ensemble</h3>
                <p className="text-xs text-gray-500 mt-0.5">{outfit.description}</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 block">Complete Outfit Value</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#1A1A2E]">
                      ₹{(outfit.totalPrice * 0.85).toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs line-through text-gray-400">
                      ₹{outfit.totalPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                      15% Bundle Savings
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleAddAllToCart}
                  className="px-5 py-3 bg-[#1A1A2E] hover:bg-black text-white rounded-2xl text-xs font-bold transition shadow flex items-center gap-2 shrink-0"
                >
                  {addedToBag ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>Outfit Added to Bag!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-[#E8C547]" />
                      <span>Add Complete Look</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Garment Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {outfit.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-3xl border border-[#E8E8E4] overflow-hidden shadow-sm flex flex-col justify-between group hover:shadow-md transition"
                >
                  <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider text-[#1A1A2E] shadow">
                      {item.category}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h4 className="font-serif text-base font-bold text-[#1A1A2E] group-hover:text-[#E8C547] transition">
                        {item.title}
                      </h4>
                      <div className="text-sm font-bold text-[#1A1A2E] mt-1">
                        ₹{item.price.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <Link
                      href={`/products/${item.slug}`}
                      className="w-full py-2 bg-[#FAFAF8] border border-[#E8E8E4] hover:border-black rounded-xl text-xs font-semibold text-center block transition"
                    >
                      Inspect Garment
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
