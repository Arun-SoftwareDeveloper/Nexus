'use client';

import React, { useState } from 'react';
import { Check, X, Shield, Star, ShoppingBag, ArrowLeft, Plus } from 'lucide-react';

interface CompareProduct {
  id: string;
  title: string;
  category: string;
  price: number;
  compareAtPrice: number;
  image: string;
  rating: number;
  reviewsCount: number;
  material: string;
  fit: string;
  origin: string;
  gstRate: string;
  careInstructions: string;
  warranty: string;
  inStock: boolean;
}

const COMPARISON_ITEMS: CompareProduct[] = [
  {
    id: 'prod_1',
    title: 'Double-Breasted Wool-Cashmere Blazer',
    category: "Men's Tailoring",
    price: 8499,
    compareAtPrice: 11999,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    rating: 4.9,
    reviewsCount: 38,
    material: '90% Italian Virgin Wool, 10% Cashmere',
    fit: 'Structured Tailored Fit with Half-Canvas Chest',
    origin: 'Hand-tailored in Biella, Italy & Finished in Bengaluru',
    gstRate: '12% GST Included with HSN 6203',
    careInstructions: 'Dry Clean Only, Steam Press with Cloth Barrier',
    warranty: 'Lifetime Complimentary Button & Stitch Repairs',
    inStock: true,
  },
  {
    id: 'prod_2',
    title: 'Ribbed Merino Wool Oversized Turtleneck',
    category: "Women's Knitwear",
    price: 4999,
    compareAtPrice: 6999,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
    rating: 4.8,
    reviewsCount: 52,
    material: '100% Extra-Fine Australian Merino Wool (19.5 micron)',
    fit: 'Relaxed Drop-Shoulder Silhouette',
    origin: 'Spun in Scotland, Knitted in Ludhiana Hub',
    gstRate: '12% GST Included with HSN 6110',
    careInstructions: 'Hand Wash Cold or Delicates Cycle; Lay Flat to Dry',
    warranty: '1-Year Anti-Pilling Guarantee',
    inStock: true,
  },
  {
    id: 'prod_4',
    title: 'Tailored Pleated Trousers in Charcoal',
    category: "Men's Tailoring",
    price: 3799,
    compareAtPrice: 4999,
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800',
    rating: 4.7,
    reviewsCount: 29,
    material: '100% High-Twist Tropical Wool (Crease-Resistant)',
    fit: 'High-Rise Double Pleats with Side Adjusters',
    origin: 'Finished in Jaipur Atelier',
    gstRate: '12% GST Included with HSN 6203',
    careInstructions: 'Dry Clean Recommended, Low Heat Iron',
    warranty: 'Complimentary Hemming & Inseam Tailoring',
    inStock: true,
  },
];

export default function CompareProductsPage() {
  const [items, setItems] = useState<CompareProduct[]>(COMPARISON_ITEMS);

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/" className="p-2 border border-[#E8E8E4] rounded-xl hover:bg-gray-100 transition">
              <ArrowLeft className="w-4 h-4 text-[#1A1A2E]" />
            </a>
            <div>
              <h1 className="font-serif text-xl font-bold text-[#1A1A2E]">Side-by-Side Product Comparison</h1>
              <p className="text-xs text-gray-500">Examine fabrics, tailoring silhouettes, GST classifications, and warranty coverage</p>
            </div>
          </div>
          <a
            href="/"
            className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-[#E8C547]" /> Add More Products
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {items.length === 0 ? (
          <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E8E4] space-y-4">
            <h3 className="font-serif text-2xl font-bold text-[#1A1A2E]">No Items in Comparison Deck</h3>
            <p className="text-xs text-gray-500">Select garments from our catalog to compare craftsmanship and specifications.</p>
            <a href="/" className="inline-block px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold">
              Browse Atelier Catalog
            </a>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E8E8E4] shadow-sm overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8E8E4]">
                  <th className="p-6 text-left w-64 bg-[#FAFAF8] font-serif text-sm font-bold text-[#1A1A2E]">
                    Specification
                  </th>
                  {items.map((item) => (
                    <th key={item.id} className="p-6 text-left min-w-[280px] align-top relative">
                      <button
                        onClick={() => removeItem(item.id)}
                        className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                        title="Remove from comparison"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 mb-4 border border-[#E8E8E4]">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                        {item.category}
                      </span>
                      <h3 className="font-serif text-base font-bold text-[#1A1A2E] mt-1 line-clamp-2">
                        {item.title}
                      </h3>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-lg font-bold text-[#1A1A2E]">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs line-through text-gray-400">
                          ₹{item.compareAtPrice.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <button
                        onClick={() => alert(`Added ${item.title} to bag!`)}
                        className="w-full mt-4 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-[#E8C547]" /> Add to Bag
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E4]">
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Client Rating</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4">
                      <div className="flex items-center gap-1.5">
                        <Star className="w-4 h-4 text-[#E8C547] fill-current" />
                        <span className="font-bold text-[#1A1A2E]">{item.rating}</span>
                        <span className="text-gray-400">({item.reviewsCount} reviews)</span>
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Fabric Composition</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4 text-gray-800 font-medium">
                      {item.material}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Cut & Silhouette</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4 text-gray-800">
                      {item.fit}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Milling & Craft Origin</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4 text-gray-800">
                      {item.origin}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Tax Compliance</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4 text-emerald-800 font-semibold bg-emerald-50/50">
                      {item.gstRate}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Care Instructions</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4 text-gray-600">
                      {item.careInstructions}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Atelier Guarantee</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4 text-[#1A1A2E] font-medium flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-[#2D7A5F]" /> {item.warranty}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-bold bg-[#FAFAF8] text-gray-700">Hub Stock Availability</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-4">
                      {item.inStock ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                          <Check className="w-3 h-3" /> Ready for Express Dispatch
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-bold text-[10px]">
                          <X className="w-3 h-3" /> Pre-order Only
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
