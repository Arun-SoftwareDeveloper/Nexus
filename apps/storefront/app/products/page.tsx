'use client';

import React, { useState, useEffect, useCallback, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  PackageOpen,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import AmazonFilterSidebar, { FilterState, FacetData } from '@/components/catalog/AmazonFilterSidebar';
import AmazonFilterHeader from '@/components/catalog/AmazonFilterHeader';
import AmazonProductCard from '@/components/catalog/AmazonProductCard';
import { ProductGridSkeleton } from '@/components/ui/skeletons/ProductSkeletons';

function ProductsCatalogContent() {
  const searchParams = useSearchParams();

  // 1. Initial State synchronized from URL Query Parameters
  const initialFilterState: FilterState = useMemo(() => {
    return {
      category: searchParams.get('category') || 'all',
      brand: searchParams.get('brand') ? searchParams.get('brand')!.split(',').filter(Boolean) : [],
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      rating: searchParams.get('rating') ? Number(searchParams.get('rating')) : undefined,
      availability: (searchParams.get('availability') as any) || 'all',
      sizes: searchParams.get('sizes') ? searchParams.get('sizes')!.split(',').filter(Boolean) : [],
      colors: searchParams.get('colors') ? searchParams.get('colors')!.split(',').filter(Boolean) : [],
      discount: searchParams.get('discount') ? Number(searchParams.get('discount')) : undefined,
      dealsOnly: searchParams.get('dealsOnly') === 'true',
      pinCode: searchParams.get('pinCode') || undefined,
    };
  }, [searchParams]);

  const [filterState, setFilterState] = useState<FilterState>(initialFilterState);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(searchParams.get('q') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [pageSize, setPageSize] = useState(Number(searchParams.get('limit')) || 24);
  const [browsingMode, setBrowsingMode] = useState<'paginated' | 'infinite'>(
    (searchParams.get('mode') as any) || 'paginated'
  );
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // 2. Data State
  const [products, setProducts] = useState<any[]>([]);
  const [facets, setFacets] = useState<FacetData | undefined>(undefined);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const sentinelRef = React.useRef<HTMLDivElement>(null);
  const catalogAbortRef = React.useRef<AbortController | null>(null);

  // Debounce search query changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Synchronize state changes to browser URL for sharing & bookmarking
  const syncUrlWithState = useCallback(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams();
    if (page > 1) params.set('page', page.toString());
    if (pageSize !== 24) params.set('limit', pageSize.toString());
    if (browsingMode !== 'paginated') params.set('mode', browsingMode);
    if (debouncedSearch) params.set('q', debouncedSearch);
    if (filterState.category && filterState.category !== 'all') params.set('category', filterState.category);
    if (filterState.brand.length > 0) params.set('brand', filterState.brand.join(','));
    if (filterState.minPrice !== undefined) params.set('minPrice', filterState.minPrice.toString());
    if (filterState.maxPrice !== undefined) params.set('maxPrice', filterState.maxPrice.toString());
    if (filterState.rating) params.set('rating', filterState.rating.toString());
    if (filterState.availability && filterState.availability !== 'all') params.set('availability', filterState.availability);
    if (filterState.sizes.length > 0) params.set('sizes', filterState.sizes.join(','));
    if (filterState.colors.length > 0) params.set('colors', filterState.colors.join(','));
    if (filterState.discount) params.set('discount', filterState.discount.toString());
    if (filterState.dealsOnly) params.set('dealsOnly', 'true');
    if (filterState.pinCode) params.set('pinCode', filterState.pinCode);
    if (sort && sort !== 'featured') params.set('sort', sort);

    const queryString = params.toString();
    const newUrl = `${window.location.pathname}${queryString ? `?${queryString}` : ''}`;
    window.history.replaceState(null, '', newUrl);
  }, [filterState, debouncedSearch, sort, page, pageSize, browsingMode]);

  // 3. Fetch Products and Facets from Backend with AbortController
  const fetchCatalog = useCallback(async (isAppend = false) => {
    // Abort pending in-flight requests to eliminate race conditions
    if (catalogAbortRef.current) {
      catalogAbortRef.current.abort();
    }
    const controller = new AbortController();
    catalogAbortRef.current = controller;

    try {
      if (isAppend) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', pageSize.toString());
      if (debouncedSearch) params.set('q', debouncedSearch);
      if (filterState.category && filterState.category !== 'all') params.set('category', filterState.category);
      if (filterState.brand.length > 0) params.set('brand', filterState.brand.join(','));
      if (filterState.minPrice !== undefined) params.set('minPrice', filterState.minPrice.toString());
      if (filterState.maxPrice !== undefined) params.set('maxPrice', filterState.maxPrice.toString());
      if (filterState.rating) params.set('rating', filterState.rating.toString());
      if (filterState.availability && filterState.availability !== 'all') params.set('availability', filterState.availability);
      if (filterState.sizes.length > 0) params.set('sizes', filterState.sizes.join(','));
      if (filterState.colors.length > 0) params.set('colors', filterState.colors.join(','));
      if (filterState.discount) params.set('discount', filterState.discount.toString());
      if (filterState.dealsOnly) params.set('dealsOnly', 'true');
      if (filterState.pinCode) params.set('pinCode', filterState.pinCode);
      if (sort) params.set('sort', sort);

      const res = await fetch(`/api/products?${params.toString()}`, {
        signal: controller.signal,
      });
      const data = await res.json();

      if (data.success) {
        const fetchedItems = data.products || data.data || [];
        if (isAppend) {
          setProducts((prev) => {
            const existingIds = new Set(prev.map((p) => p.id || p._id));
            const newUnique = fetchedItems.filter((p: any) => !existingIds.has(p.id || p._id));
            return [...prev, ...newUnique];
          });
        } else {
          setProducts(fetchedItems);
        }
        if (data.facets) setFacets(data.facets);
        setTotal(data.meta?.total || 0);
        setTotalPages(data.meta?.totalPages || 1);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Failed to load catalog products:', err);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filterState, debouncedSearch, sort, page, pageSize]);

  useEffect(() => {
    fetchCatalog(browsingMode === 'infinite' && page > 1);
    syncUrlWithState();

    return () => {
      if (catalogAbortRef.current) {
        catalogAbortRef.current.abort();
      }
    };
  }, [fetchCatalog, syncUrlWithState, browsingMode, page]);

  // Infinite Scroll IntersectionObserver Sentinel
  useEffect(() => {
    if (browsingMode !== 'infinite') return;
    if (loading || loadingMore || page >= totalPages) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && page < totalPages && !loading && !loadingMore) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 0.1, rootMargin: '250px' }
    );

    const target = sentinelRef.current;
    if (target) observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [browsingMode, loading, loadingMore, page, totalPages]);

  // Handle filter changes (resets pagination to page 1)
  const handleFilterChange = (newFilters: FilterState) => {
    setFilterState(newFilters);
    setPage(1);
  };

  // Reset all filters
  const handleResetAll = () => {
    setFilterState({
      category: 'all',
      brand: [],
      minPrice: undefined,
      maxPrice: undefined,
      rating: undefined,
      availability: 'all',
      sizes: [],
      colors: [],
      discount: undefined,
      dealsOnly: false,
      pinCode: undefined,
    });
    setSearchQuery('');
    setDebouncedSearch('');
    setSort('featured');
    setPage(1);
  };

  const startIndex = total === 0 ? 0 : (page - 1) * 16 + 1;
  const endIndex = Math.min(page * 16, total);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      {/* Navigation Header */}
      <StoreHeader />

      {/* Main Discover Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full flex-1">
        {/* Breadcrumb & Top Headline */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1.5">
            <a href="/" className="hover:underline">Home</a>
            <span>&rsaquo;</span>
            <span className="font-medium text-gray-800">
              {filterState.category && filterState.category !== 'all' ? filterState.category : 'Store Catalog'}
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A2E]">
            {debouncedSearch ? `Search Results for "${debouncedSearch}"` : 'Curated Luxury Collection'}
          </h1>
        </div>

        {/* Search Bar Input */}
        <div className="bg-white p-3 rounded-2xl border border-[#E8E8E4] shadow-sm mb-6 flex items-center gap-3">
          <Search className="w-4 h-4 text-gray-400 ml-2" />
          <input
            type="text"
            placeholder="Search across 10,000+ luxury pieces, brands, fabrics, cuts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs bg-transparent focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 text-gray-400 hover:text-black rounded-lg mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 2-Column Layout: Left Sticky Sidebar + Right Product Grid */}
        <div className="flex items-start gap-8">
          {/* Left Amazon Filter Sidebar */}
          <AmazonFilterSidebar
            facets={facets}
            filterState={filterState}
            onFilterChange={handleFilterChange}
            onResetAll={handleResetAll}
            isMobileDrawerOpen={isMobileDrawerOpen}
            onCloseMobileDrawer={() => setIsMobileDrawerOpen(false)}
            totalProducts={total}
          />

          {/* Right Product Section */}
          <section className="flex-1 min-w-0">
            {/* Amazon-Style Filter Header & Sorting */}
            <AmazonFilterHeader
              total={total}
              startIndex={startIndex}
              endIndex={endIndex}
              searchQuery={debouncedSearch}
              categoryName={filterState.category}
              sort={sort}
              onSortChange={(newSort) => {
                setSort(newSort);
                setPage(1);
              }}
              filterState={filterState}
              onFilterChange={handleFilterChange}
              onResetAll={handleResetAll}
              onOpenMobileDrawer={() => setIsMobileDrawerOpen(true)}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              browsingMode={browsingMode}
              onBrowsingModeChange={(newMode) => {
                setBrowsingMode(newMode);
                setPage(1);
              }}
              pageSize={pageSize}
              onPageSizeChange={(newSize) => {
                setPageSize(newSize);
                setPage(1);
              }}
            />

            {/* Product Grid Area */}
            {loading && products.length === 0 ? (
              // Skeleton Loading Grid
              <ProductGridSkeleton count={pageSize > 12 ? 12 : pageSize} />
            ) : products.length === 0 ? (
              // Empty Search & Filter State
              <div className="bg-white rounded-3xl border border-[#E8E8E4] p-12 text-center max-w-lg mx-auto my-8 shadow-sm">
                <div className="w-16 h-16 bg-[#FAFAF8] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#E8E8E4]">
                  <PackageOpen className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-1">No products match your criteria</h3>
                <p className="text-xs text-gray-500 mb-6">
                  Try adjusting or clearing your selected filters to find what you're looking for.
                </p>
                <button
                  onClick={handleResetAll}
                  className="px-5 py-2.5 bg-[#1A1A2E] text-white text-xs font-semibold rounded-xl hover:bg-black transition shadow-sm inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset All Filters</span>
                </button>
              </div>
            ) : (
              // Active Product Grid / List
              <>
                <div
                  className={`grid gap-3.5 sm:gap-5 ${
                    viewMode === 'grid'
                      ? 'grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4'
                      : 'grid-cols-1'
                  }`}
                >
                  {products.map((p) => (
                    <AmazonProductCard
                      key={p.id || p._id}
                      product={p}
                      viewMode={viewMode}
                    />
                  ))}
                </div>

                {/* Infinite Scroll Sentinel & Loading Indicator */}
                {browsingMode === 'infinite' && (
                  <div ref={sentinelRef} className="py-8 text-center">
                    {loadingMore && (
                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-[#E8E8E4] text-xs font-semibold text-gray-600 shadow-sm animate-pulse">
                        <div className="w-3 h-3 rounded-full border-2 border-t-transparent border-[#1A1A2E] animate-spin" />
                        <span>Loading more products...</span>
                      </div>
                    )}
                    {page >= totalPages && total > 0 && (
                      <div className="text-xs text-gray-400 py-4 font-mono">
                        ✓ You have viewed all {total.toLocaleString('en-IN')} products
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* Numbered Pagination Controls (Only in Paginated Mode) */}
            {browsingMode === 'paginated' && totalPages > 1 && (
              <div className="mt-10 pt-6 border-t border-[#E8E8E4] flex items-center justify-between">
                <button
                  onClick={() => {
                    setPage((prev) => Math.max(1, prev - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={page === 1}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                    page === 1
                      ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                      : 'border-[#E8E8E4] bg-white text-gray-800 hover:border-black'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1.5 text-xs">
                  {[...Array(totalPages)].map((_, idx) => {
                    const pageNum = idx + 1;
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= page - 1 && pageNum <= page + 1)
                    ) {
                      return (
                        <button
                          key={pageNum}
                          onClick={() => {
                            setPage(pageNum);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`w-8 h-8 rounded-xl font-bold transition ${
                            page === pageNum
                              ? 'bg-[#1A1A2E] text-white shadow-2xs'
                              : 'bg-white border border-[#E8E8E4] text-gray-700 hover:border-black'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    }
                    if (pageNum === page - 2 || pageNum === page + 2) {
                      return <span key={pageNum} className="text-gray-400">...</span>;
                    }
                    return null;
                  })}
                </div>

                <button
                  onClick={() => {
                    setPage((prev) => Math.min(totalPages, prev + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  disabled={page === totalPages}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                    page === totalPages
                      ? 'border-gray-200 text-gray-300 cursor-not-allowed'
                      : 'border-[#E8E8E4] bg-white text-gray-800 hover:border-black'
                  }`}
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <StoreFooter />
    </div>
  );
}

export default function ProductsCatalogPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAF8]" />}>
      <ProductsCatalogContent />
    </Suspense>
  );
}
