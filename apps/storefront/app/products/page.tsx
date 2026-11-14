'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Filter, ShoppingBag, Heart, ArrowUpDown, ChevronDown, Check, X, SlidersHorizontal } from 'lucide-react';

interface ProductItem {
  id: string;
  _id?: string;
  title: string;
  slug: string;
  category?: string;
  categoryId?: { name: string; slug: string };
  price: number;
  compareAtPrice?: number;
  image?: string;
  images?: Array<{ url: string }>;
  variants?: Array<{
    sku: string;
    price: number;
    compareAtPrice?: number;
    stock: number;
    attributeCombination: Record<string, string>;
  }>;
  averageRating?: number;
  reviewCount?: number;
  isAvailable?: boolean;
}

export default function ProductsCatalogPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);

  // Filters State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [sort, setSort] = useState<string>('newest');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [inStockOnly, setInStockOnly] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Products
  const fetchProducts = useCallback(
    async (pageNum: number, isAppend = false) => {
      try {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        const params = new URLSearchParams();
        params.set('page', pageNum.toString());
        params.set('limit', '16');
        if (debouncedSearch) params.set('q', debouncedSearch);
        if (category !== 'all') params.set('category', category);
        if (sort) params.set('sort', sort);
        if (minPrice !== '') params.set('minPrice', minPrice.toString());
        if (maxPrice !== '') params.set('maxPrice', maxPrice.toString());

        const res = await fetch(`/api/products?${params.toString()}`);
        const data = await res.json();

        if (data.success && data.data) {
          if (isAppend) {
            setProducts((prev) => [...prev, ...data.data]);
          } else {
            setProducts(data.data);
          }
          setTotal(data.meta?.total || data.data.length);
          setHasMore(data.meta?.hasMore || false);
        }
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [debouncedSearch, category, sort, minPrice, maxPrice]
  );

  useEffect(() => {
    fetchProducts(1, false);
  }, [fetchProducts]);

  const observerSentinelRef = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore) {
      setPage((prev) => {
        const nextPage = prev + 1;
        fetchProducts(nextPage, true);
        return nextPage;
      });
    }
  }, [loadingMore, hasMore, fetchProducts]);

  // Infinite scroll intersection observer
  useEffect(() => {
    const sentinel = observerSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          loadMore();
        }
      },
      { rootMargin: '400px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, hasMore, loadingMore, loading]);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">
            NEXUS
          </a>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <a href="/cart" className="hover:text-[#E8C547] transition">Bag</a>
            <a href="/account" className="hover:text-[#E8C547] transition">Account</a>
            <a href="/orders/track" className="hover:text-[#E8C547] transition">Track Order</a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Breadcrumb & Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
            <a href="/" className="hover:underline">Home</a>
            <span>&bull;</span>
            <span className="text-[#1A1A1A] font-medium">Catalog</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Complete Product Collection</h1>
              <p className="text-xs text-gray-500 mt-1">
                Showing {products.length} of {total.toLocaleString()} tailored garments and accessories
              </p>
            </div>

            {/* Quick Sort Bar */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-xs bg-white border border-[#E8E8E4] rounded-lg font-medium focus:outline-none focus:border-[#1A1A2E]"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search across 10,000+ pieces..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] transition"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-black">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {['all', 'mens-clothing', 'womens-clothing', 'accessories'].map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  category === cat
                    ? 'bg-[#1A1A2E] text-white'
                    : 'bg-[#FAFAF8] border border-[#E8E8E4] text-[#1A1A1A] hover:bg-gray-100'
                }`}
              >
                {cat.replace('-', "'s ")}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-[#E8E8E4] p-4 space-y-4 animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 rounded-xl" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-[#E8E8E4] text-center max-w-md mx-auto my-12 space-y-4">
            <SlidersHorizontal className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">No Products Found</h3>
            <p className="text-xs text-gray-500">
              We couldn't find any items matching your search or active filters. Try broadening your criteria.
            </p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('all');
                setMinPrice('');
                setMaxPrice('');
              }}
              className="px-5 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map((p) => {
                const primaryImage = p.images?.[0]?.url || p.image || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800';
                const displayPrice = p.variants?.[0]?.price ? p.variants[0].price / 100 : p.price || 4999;
                const comparePrice = p.variants?.[0]?.compareAtPrice ? p.variants[0].compareAtPrice / 100 : p.compareAtPrice;

                return (
                  <a
                    key={p._id || p.id}
                    href={`/products/${p.slug}`}
                    className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group block"
                  >
                    <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
                      <img
                        src={primaryImage}
                        alt={p.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                          {p.categoryId?.name || 'Luxury Tailoring'}
                        </span>
                        <h3 className="font-serif text-sm font-bold text-[#1A1A2E] mt-0.5 line-clamp-1 group-hover:text-[#E8C547] transition">
                          {p.title}
                        </h3>
                      </div>
                      <div className="flex items-baseline gap-2 pt-1">
                        <span className="text-base font-bold text-[#1A1A2E]">
                          ₹{displayPrice.toLocaleString('en-IN')}
                        </span>
                        {comparePrice && (
                          <span className="text-xs line-through text-gray-400">
                            ₹{comparePrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>

            {/* Infinite Scroll Sentinel & Load More */}
            <div ref={observerSentinelRef} className="text-center pt-4">
              {hasMore && (
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-8 py-3 bg-[#1A1A2E] hover:bg-black text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {loadingMore ? 'Loading Next Batch...' : 'Load More Products'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
