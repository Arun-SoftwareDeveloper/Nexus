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
import { AiFitStudio, isTryOnEligible } from '@/components/AiFitStudio';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

const CURATED_TRIAL_APPAREL = [
  {
    _id: 'trial_blazer_1',
    title: 'Double-Breasted Wool-Cashmere Blazer',
    category: { name: "Men's Tailoring" },
    price: 849900,
    images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=800&q=80' }],
    variants: [{ sku: 'NX-BLZ-40', size: '40', color: 'Navy', price: 849900, stock: 6 }],
  },
  {
    _id: 'trial_shirt_1',
    title: 'Italian Oxford Cotton Dress Shirt',
    category: { name: "Men's Shirts" },
    price: 349900,
    images: [{ url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80' }],
    variants: [{ sku: 'NX-SHT-M', size: 'M', color: 'Crisp White', price: 349900, stock: 12 }],
  },
  {
    _id: 'trial_tee_1',
    title: 'Supima Heavyweight Crewneck T-Shirt',
    category: { name: 'Casual T-Shirts' },
    price: 189900,
    images: [{ url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80' }],
    variants: [{ sku: 'NX-TEE-M', size: 'M', color: 'Ivory', price: 189900, stock: 18 }],
  },
  {
    _id: 'trial_knit_1',
    title: 'Ribbed Merino Wool Oversized Turtleneck',
    category: { name: "Women's Knitwear" },
    price: 499900,
    images: [{ url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80' }],
    variants: [{ sku: 'NX-KNT-S', size: 'S', color: 'Oatmeal', price: 499900, stock: 8 }],
  },
];

type TrialCategoryFilter = 'ALL' | 'SHIRTS' | 'TSHIRTS' | 'BLAZERS' | 'DRESSES';

export default function StandaloneTryOnPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categoryTab, setCategoryTab] = useState<TrialCategoryFilter>('ALL');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCatalog() {
      try {
        const queries = ['shirt', 't-shirt', 'blazer', 'dress', 'jacket'];
        const responses = await Promise.all(
          queries.map((q) =>
            fetch(`/api/products?q=${encodeURIComponent(q)}&limit=16`)
              .then((r) => r.json())
              .catch(() => ({}))
          )
        );

        const mergedMap = new Map<string, any>();
        for (const res of responses) {
          const list = res.products || res.data || [];
          for (const p of list) {
            const id = String(p._id || p.id);
            if (!mergedMap.has(id) && isTryOnEligible(p)) {
              mergedMap.set(id, p);
            }
          }
        }

        const eligible = Array.from(mergedMap.values());
        const finalProducts = eligible.length > 0 ? eligible : CURATED_TRIAL_APPAREL;
        setProducts(finalProducts);
        setSelectedProduct(finalProducts[0]);
      } catch (e) {
        console.warn('Failed to fetch trial room apparel', e);
        setProducts(CURATED_TRIAL_APPAREL);
        setSelectedProduct(CURATED_TRIAL_APPAREL[0]);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (categoryTab === 'ALL') return true;
    const text = `${p.title || ''} ${p.category?.name || p.categoryName || p.category || ''}`.toLowerCase();
    if (categoryTab === 'SHIRTS') return text.includes('shirt') && !text.includes('t-shirt') && !text.includes('tshirt');
    if (categoryTab === 'TSHIRTS') return text.includes('t-shirt') || text.includes('tshirt') || text.includes('tee') || text.includes('polo');
    if (categoryTab === 'BLAZERS') return text.includes('blazer') || text.includes('jacket') || text.includes('suit') || text.includes('coat');
    if (categoryTab === 'DRESSES') return text.includes('dress') || text.includes('knit') || text.includes('sweater') || text.includes('kurta') || text.includes('top');
    return true;
  });

  const openStudioForProduct = (prod: any) => {
    setSelectedProduct(prod);
    setStudioOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <StoreHeader />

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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#1A1A2E]">Choose a Garment to Try On</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Showing wearable apparel only (shirts, t-shirts, blazers, jackets &amp; dresses) for the Virtual Trial Room.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-[#E8E8E4] p-1 rounded-xl text-xs overflow-x-auto">
            {(
              [
                { id: 'ALL', label: 'All Apparel' },
                { id: 'SHIRTS', label: 'Shirts' },
                { id: 'TSHIRTS', label: 'T-Shirts' },
                { id: 'BLAZERS', label: 'Blazers & Jackets' },
                { id: 'DRESSES', label: 'Dresses & Knitwear' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategoryTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition ${
                  categoryTab === tab.id
                    ? 'bg-[#1A1A2E] text-white shadow-xs'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <RotateCw className="w-8 h-8 text-[#1A1A2E] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Loading trial room garments...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-[#E8E8E4] text-xs text-gray-500">
            No garments found in this category tab. Try switching to <strong>All Apparel</strong>.
          </div>
        ) : (
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((prod) => {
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

      <StoreFooter />
    </div>
  );
}
