'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, Layers } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

const COLLECTIONS = [
  {
    id: 'mens-tailoring',
    title: "Men's Tailoring & Suiting",
    subtitle: 'Constructed chest canvas, natural horn fastenings & pure Italian wools',
    itemCount: '24 Garments',
    href: '/shop?category=mens-clothing',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=1000',
    tag: 'Signature Category',
  },
  {
    id: 'womens-knitwear',
    title: "Women's Knitwear & Fine Silks",
    subtitle: 'Hand-spun Mongolian cashmere, ribbed turtlenecks & fluid draping',
    itemCount: '18 Garments',
    href: '/shop?category=womens-clothing',
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=1000',
    tag: 'Bestseller',
  },
  {
    id: 'accessories',
    title: 'Artisanal Leather Goods & Accessories',
    subtitle: 'Full-grain vegetable-tanned leather briefcases, belts & silk scarves',
    itemCount: '14 Items',
    href: '/shop?category=accessories',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=1000',
    tag: 'Artisan Crafted',
  },
  {
    id: 'evening-wear',
    title: 'Autumn & Winter Capsule 2026',
    subtitle: 'Curated heavy-gauge knitwear, double-breasted overcoats & silk lapels',
    itemCount: '32 Garments',
    href: '/shop',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1000',
    tag: 'New Season',
  },
];

export default function CategoriesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
        {/* Header Breadcrumbs & Title */}
        <div className="mb-10 text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-900 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />
            <span>Curated Departments & Lookbooks</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1A1A2E]">
            Maison Collections
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
            Explore our meticulously engineered departments, tailored for timeless elegance and constructed from the world's most luxurious raw fibers.
          </p>
        </div>

        {/* Collections Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.id}
              href={col.href}
              className="group relative rounded-3xl overflow-hidden aspect-[4/3] bg-gray-900 shadow-md hover:shadow-2xl transition duration-500 flex flex-col justify-end p-8 text-white"
            >
              <img
                src={col.image}
                alt={col.title}
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-70 transition duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-[#E8C547] text-[#1A1A2E] text-[10px] font-bold uppercase tracking-wider rounded-md">
                    {col.tag}
                  </span>
                  <span className="text-xs text-gray-300 font-medium">{col.itemCount}</span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white group-hover:text-[#E8C547] transition">
                  {col.title}
                </h2>
                <p className="text-xs text-gray-300 max-w-md line-clamp-2">
                  {col.subtitle}
                </p>

                <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-[#E8C547]">
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* AI Try-on Banner in Collections */}
        <div className="bg-[#1A1A2E] text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 border border-[#2A2A42]">
          <div className="space-y-4 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E8C547]/20 text-[#E8C547] text-xs font-bold rounded-lg uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> AI Virtual Try-On Studio
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">
              Visualize Any Garment on Yourself Before Ordering
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Upload a single portrait and our high-fidelity generative AI will drape any garment from our collections onto your proportions with photographic realism.
            </p>
          </div>
          <Link
            href="/try-on"
            className="px-8 py-3.5 bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E] font-bold rounded-xl text-xs uppercase tracking-wider transition shadow-lg shrink-0 flex items-center gap-2"
          >
            <span>Launch Fit Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
