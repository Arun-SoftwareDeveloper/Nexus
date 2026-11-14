'use client';

import React, { useState } from 'react';
import { Heart, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([
    {
      id: 'prod_1',
      title: 'Double-Breasted Wool-Cashmere Blazer',
      price: 8499,
      image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
      category: "Men's Tailoring",
      inStock: true,
    },
    {
      id: 'prod_3',
      title: 'Handcrafted Full-Grain Leather Briefcase',
      price: 9299,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800',
      category: 'Accessories',
      inStock: true,
    },
  ]);

  const removeItem = (id: string) => {
    setWishlist((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <a href="/products" className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Discover Catalog</span>
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Private Wishlist</h1>
          <p className="text-xs text-gray-500 mt-1">{wishlist.length} curated luxury pieces saved to your account</p>
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-white p-16 rounded-3xl border border-[#E8E8E4] text-center max-w-md mx-auto space-y-4">
            <Heart className="w-12 h-12 text-gray-300 mx-auto" />
            <h2 className="font-serif text-xl font-bold text-[#1A1A2E]">Your Wishlist is Empty</h2>
            <p className="text-xs text-gray-500">Save your favorite seasonal essentials to monitor availability and drops.</p>
            <a
              href="/products"
              className="inline-block px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
            >
              Explore Collection
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-[#E8E8E4] p-4 flex flex-col justify-between shadow-sm space-y-4 group">
                <div className="relative aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <button
                    onClick={() => removeItem(item.id)}
                    className="absolute top-2.5 right-2.5 p-2 bg-white/90 rounded-full text-gray-400 hover:text-red-500 transition shadow-sm"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{item.category}</span>
                  <h3 className="font-serif text-sm font-bold text-[#1A1A2E] line-clamp-1 mt-0.5">{item.title}</h3>
                  <span className="text-sm font-bold text-[#1A1A2E] mt-1 block">₹{item.price.toLocaleString('en-IN')}</span>
                </div>
                <a
                  href="/cart"
                  className="w-full py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <ShoppingBag className="w-3.5 h-3.5 text-[#E8C547]" />
                  <span>Move to Bag</span>
                </a>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
