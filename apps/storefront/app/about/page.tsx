'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, Shield, Award, Heart, ArrowRight, CheckCircle2 } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-16 flex-1 w-full">
        {/* Hero Editorial Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-widest text-[#E8C547] bg-[#1A1A2E] px-3.5 py-1 rounded-full">
            Our Maison Heritage
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl font-bold text-[#1A1A2E] leading-tight">
            Understated Luxury, Engineered for Modern Life.
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
            NEXUS was established to bridge centuries-old Italian tailoring traditions with cutting-edge artificial intelligence, creating a wardrobe that is timeless, ethical, and flawlessly fitted.
          </p>
        </div>

        {/* Hero Image */}
        <div className="rounded-3xl overflow-hidden aspect-[21/9] bg-[#1A1A2E] relative shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1600"
            alt="NEXUS Atelier Craftsmanship"
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-8 sm:p-12">
            <div className="text-white space-y-1 max-w-xl">
              <span className="text-xs font-bold tracking-widest uppercase text-[#E8C547]">
                Atelier Philosophy
              </span>
              <p className="font-serif text-xl sm:text-2xl font-semibold">
                "True elegance does not shout; it whispers through precision cut, unyielding drape, and natural fibers."
              </p>
            </div>
          </div>
        </div>

        {/* Three Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center">
              <Award className="w-6 h-6 text-[#E8C547]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">
              Uncompromising Raw Materials
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Every garment begins at source. We partner directly with historic mills in Biella for structured wool canvas, Mongolian cooperatives for Grade-A cashmere, and Tuscan tanneries for full-grain vegetable-tanned leathers.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-[#E8C547]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">
              Generative AI Fit Studio
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              We eliminated sizing guesswork. Our proprietary virtual try-on technology uses generative diffusion models to drape garments precisely over your photo, respecting authentic gravity, fabric weave, and contours.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-900 border border-amber-200/50 flex items-center justify-center">
              <Heart className="w-6 h-6 text-[#E8C547]" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">
              Ethical & Sustainable Craft
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Fast fashion produces disposable waste. We operate in micro-batch runs with zero deadstock policies. By utilizing AI fit prediction, our return and carbon emissions footprints are 68% lower than industry averages.
            </p>
          </div>
        </div>

        {/* Brand Metrics Strip */}
        <div className="bg-[#1A1A2E] text-white rounded-3xl p-8 sm:p-12 border border-[#2A2A42] grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-[#E8C547]">100%</div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Natural Fibers</p>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-[#E8C547]">98.4%</div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">AI Fit Precision</p>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-[#E8C547]">15,000+</div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Bespoke Deliveries</p>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-[#E8C547]">Zero</div>
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Landfill Waste</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center space-y-4 pt-4">
          <h3 className="font-serif text-2xl font-bold text-[#1A1A2E]">
            Experience the NEXUS Difference
          </h3>
          <div className="flex justify-center gap-4">
            <Link
              href="/shop"
              className="px-8 py-3.5 bg-[#1A1A2E] text-white hover:bg-black rounded-xl text-xs font-semibold uppercase tracking-wider transition shadow-sm inline-flex items-center gap-2"
            >
              <span>Explore The Collection</span>
              <ArrowRight className="w-4 h-4 text-[#E8C547]" />
            </Link>
          </div>
        </div>
      </main>

      <StoreFooter />
    </div>
  );
}
