'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShoppingBag,
  ArrowLeft,
  ChevronRight,
  RotateCw,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { AiFitStudio } from '@/components/AiFitStudio';

export default function StandaloneTryOnPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCatalog() {
      try {
        const res = await fetch('/api/products?limit=12');
        const data = await res.json();
        if (data.products && data.products.length > 0) {
          setProducts(data.products);
          setSelectedProduct(data.products[0]);
        }
      } catch (e) {
        console.warn('Failed to fetch products', e);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, []);

  const openStudioForProduct = (prod: any) => {
    setSelectedProduct(prod);
    setStudioOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/" className="text-gray-400 hover:text-black flex items-center gap-1 text-xs font-semibold">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Store</span>
            </a>
            <div className="h-4 w-px bg-gray-200" />
            <a href="/" className="font-serif text-xl font-bold tracking-widest text-[#1A1A2E]">
              NEXUS
            </a>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E8C547]/20 text-[#1A1A2E] border border-[#E8C547]/40">
              Personalized AI Fit Experience
            </span>
            <a href="/cart" className="text-xs font-bold hover:text-[#E8C547]">
              Bag
            </a>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-white to-[#FAFAF8] border-b border-[#E8E8E4] px-6 py-12">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A2E] text-[#E8C547] text-xs font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI VIRTUAL TRY-ON STUDIO</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1A1A2E] tracking-tight">
            See the Fit Before You Wear It.
          </h1>

          <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
            Upload a single front-facing photograph and virtually try on our Italian tailored shirts,
            fine cashmere knitwear, and structured wool blazers with photorealistic drape.
          </p>
        </div>
      </section>

      {/* Select Garment Section */}
      <main className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#1A1A2E]">Choose a Garment to Try On</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Select any piece below to launch the interactive 3-panel Fit Studio.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <RotateCw className="w-8 h-8 text-[#1A1A2E] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Loading catalog garments...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((prod) => {
              const image =
                prod.images?.[0]?.url ||
                'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80';
              const pricePaise = prod.price || prod.variants?.[0]?.price || 849900;

              return (
                <div
                  key={prod._id}
                  className="bg-white rounded-2xl border border-[#E8E8E4] shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                >
                  <div className="aspect-[3/4] bg-[#F4F4F0] overflow-hidden relative">
                    <img
                      src={image}
                      alt={prod.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/60 backdrop-blur rounded text-[10px] font-bold text-white">
                      TRY-ON READY
                    </div>
                  </div>

                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block truncate">
                        {prod.category?.name || "Men's Tailoring"}
                      </span>
                      <h3 className="font-serif font-bold text-sm text-[#1A1A2E] line-clamp-1 mt-0.5">
                        {prod.title}
                      </h3>
                      <p className="text-xs font-bold text-gray-900 mt-1">
                        ₹{(pricePaise / 100).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <button
                      onClick={() => openStudioForProduct(prod)}
                      className="w-full py-2.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-xs font-bold rounded-xl transition shadow flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />
                      <span>Launch AI Try-On</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* AI Fit Studio Modal */}
      {selectedProduct && (
        <AiFitStudio
          isOpen={studioOpen}
          onClose={() => setStudioOpen(false)}
          product={selectedProduct}
        />
      )}
    </div>
  );
}
