'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Trash2, ShoppingBag, ArrowLeft, Sparkles, ArrowRight, Check, AlertCircle, LogIn } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import { ApiClient } from '@/lib/api-client';

interface WishlistItem {
  id: string;
  productId: string;
  title: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  category: string;
  inStock: boolean;
  addedAt?: string;
}

export default function GlobalWishlistPage() {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [movedToBag, setMovedToBag] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    setLoading(true);
    setError(null);
    if (typeof window === 'undefined') return;

    const token = localStorage.getItem('accessToken');
    if (!token) {
      setIsAuthenticated(false);
      setWishlist([]);
      setLoading(false);
      return;
    }

    setIsAuthenticated(true);
    const res = await ApiClient.get<WishlistItem[]>('/api/me/wishlist');
    if (res.success && Array.isArray(res.data)) {
      setWishlist(res.data);
    } else {
      setError(res.error?.message || 'Unable to retrieve your private wishlist.');
      setWishlist([]);
    }
    setLoading(false);
  };

  const removeItem = async (id: string) => {
    const previous = [...wishlist];
    // Optimistic UI update
    setWishlist((prev) => prev.filter((item) => item.id !== id && item.productId !== id));

    const res = await ApiClient.delete(`/api/me/wishlist?productId=${id}`);
    if (!res.success) {
      // Rollback on failure
      setWishlist(previous);
      setError('Unable to remove garment from wishlist. Please try again.');
    }
  };

  const moveToBag = async (item: WishlistItem) => {
    setMovedToBag(item.id);
    try {
      const res = await ApiClient.post('/api/me/cart', {
        productId: item.productId,
        variantId: `${item.productId}_v1`,
        quantity: 1,
      });

      if (res.success) {
        await removeItem(item.id);
        setTimeout(() => setMovedToBag(null), 2000);
      } else {
        setError(res.error?.message || 'Unable to move garment to bag.');
        setMovedToBag(null);
      }
    } catch {
      setError('Network error moving garment to shopping bag.');
      setMovedToBag(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-6xl mx-auto px-6 py-12 space-y-8 flex-1 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E8E4]">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Private Wishlist</h1>
            <p className="text-xs text-gray-500 mt-1">
              {isAuthenticated
                ? `${wishlist.length} curated luxury garments saved to your private profile`
                : 'Sign in to access and manage your private wardrobe selections'}
            </p>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold text-gray-600 hover:text-black transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#E8E8E4] p-4 space-y-3 animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 rounded-xl" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : !isAuthenticated ? (
          <div className="bg-white p-16 rounded-3xl border border-[#E8E8E4] text-center max-w-md mx-auto space-y-4 shadow-xs">
            <LogIn className="w-12 h-12 text-[#E8C547] mx-auto" />
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">Sign In Required</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Your wishlist is privately secured and associated with your account credentials.
            </p>
            <div className="pt-2">
              <Link
                href="/login?redirect=/wishlist"
                className="px-8 py-3 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition inline-flex items-center gap-2"
              >
                <span>Sign In to Your Account</span>
                <ArrowRight className="w-4 h-4 text-[#E8C547]" />
              </Link>
            </div>
          </div>
        ) : wishlist.length === 0 ? (
          <div className="bg-white p-16 rounded-3xl border border-[#E8E8E4] text-center max-w-md mx-auto space-y-4 shadow-xs">
            <Heart className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">Your Wishlist is Empty</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Explore our new season tailoring, cashmere knitwear, and handcrafted accessories to curate your wardrobe.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition inline-block"
              >
                Discover Collections
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item) => (
              <div
                key={item.id || item.productId}
                className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="relative aspect-[3/4] bg-[#F4F4F0]">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeItem(item.id || item.productId)}
                    className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-white text-gray-400 hover:text-red-500 transition shadow-sm"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link
                    href={`/try-on?garment=${encodeURIComponent(item.title)}&image=${encodeURIComponent(item.image)}`}
                    className="absolute bottom-3 left-3 px-3 py-1.5 bg-[#1A1A2E]/90 hover:bg-[#1A1A2E] text-white rounded-xl text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs flex items-center gap-1.5 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />
                    <span>Try On</span>
                  </Link>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      {item.category}
                    </span>
                    <Link href={`/products/${item.slug || item.productId}`} className="hover:underline">
                      <h3 className="font-serif text-sm font-bold text-[#1A1A2E] line-clamp-1">
                        {item.title}
                      </h3>
                    </Link>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-sm text-[#1A1A2E]">₹{item.price.toLocaleString()}</span>
                      {item.compareAtPrice && (
                        <span className="text-xs text-gray-400 line-through ml-2">
                          ₹{item.compareAtPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      item.inStock ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'
                    }`}>
                      {item.inStock ? 'In Stock' : 'Limited Allocation'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-[#E8E8E4] flex gap-2">
                    <button
                      onClick={() => moveToBag(item)}
                      className={`flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition ${
                        movedToBag === item.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#1A1A2E] text-white hover:bg-black'
                      }`}
                    >
                      {movedToBag === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5 text-[#E8C547]" />
                          <span>Move to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
