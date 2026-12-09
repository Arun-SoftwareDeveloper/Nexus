'use client';

import React, { useState, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Search,
  Star,
  X,
  RotateCcw,
  Check,
  SlidersHorizontal,
  Truck,
  Sparkles,
  Tag,
  ShieldCheck,
} from 'lucide-react';

export interface FilterState {
  category?: string;
  brand: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  availability?: 'all' | 'in-stock' | 'out-of-stock';
  sizes: string[];
  colors: string[];
  discount?: number;
  dealsOnly?: boolean;
  pinCode?: string;
}

export interface FacetData {
  categories: Array<{ id: string; name: string; slug: string; count: number }>;
  brands: Array<{ name: string; count: number }>;
  priceRange: {
    min: number;
    max: number;
    countUnder500: number;
    count500To1000: number;
    count1000To2500: number;
    count2500To5000: number;
    countAbove5000: number;
  };
  ratings: Array<{ stars: number; label: string; count: number }>;
  availability: {
    inStock: number;
    outOfStock: number;
    expressDelivery: number;
  };
  sizes: Array<{ name: string; count: number }>;
  colors: Array<{ name: string; hex?: string; count: number }>;
  discounts: Array<{ minPercent: number; label: string; count: number }>;
}

interface AmazonFilterSidebarProps {
  facets?: FacetData;
  filterState: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onResetAll: () => void;
  isMobileDrawerOpen?: boolean;
  onCloseMobileDrawer?: () => void;
  totalProducts?: number;
}

export default function AmazonFilterSidebar({
  facets,
  filterState,
  onFilterChange,
  onResetAll,
  isMobileDrawerOpen = false,
  onCloseMobileDrawer,
  totalProducts = 0,
}: AmazonFilterSidebarProps) {
  // Collapsible section toggles
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    category: true,
    brand: true,
    price: true,
    rating: true,
    availability: true,
    discount: true,
    size: true,
    color: true,
    delivery: true,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Brand search within filter
  const [brandSearch, setBrandSearch] = useState('');

  // Manual price inputs
  const [manualMin, setManualMin] = useState<string>(
    filterState.minPrice !== undefined ? String(filterState.minPrice) : ''
  );
  const [manualMax, setManualMax] = useState<string>(
    filterState.maxPrice !== undefined ? String(filterState.maxPrice) : ''
  );

  // Delivery PIN code local state
  const [pinCodeInput, setPinCodeInput] = useState(filterState.pinCode || '');
  const [pinVerified, setPinVerified] = useState(Boolean(filterState.pinCode));

  // Compute active filters count
  const activeCount = useMemo(() => {
    let count = 0;
    if (filterState.category && filterState.category !== 'all') count++;
    if (filterState.brand.length > 0) count += filterState.brand.length;
    if (filterState.minPrice !== undefined || filterState.maxPrice !== undefined) count++;
    if (filterState.rating) count++;
    if (filterState.availability && filterState.availability !== 'all') count++;
    if (filterState.sizes.length > 0) count += filterState.sizes.length;
    if (filterState.colors.length > 0) count += filterState.colors.length;
    if (filterState.discount) count++;
    if (filterState.dealsOnly) count++;
    if (filterState.pinCode) count++;
    return count;
  }, [filterState]);

  // Handle multi-brand checkbox
  const handleBrandToggle = (brandName: string) => {
    const exists = filterState.brand.includes(brandName);
    const updated = exists
      ? filterState.brand.filter((b) => b !== brandName)
      : [...filterState.brand, brandName];
    onFilterChange({ ...filterState, brand: updated });
  };

  // Handle multi-size toggle
  const handleSizeToggle = (sizeName: string) => {
    const exists = filterState.sizes.includes(sizeName);
    const updated = exists
      ? filterState.sizes.filter((s) => s !== sizeName)
      : [...filterState.sizes, sizeName];
    onFilterChange({ ...filterState, sizes: updated });
  };

  // Handle multi-color toggle
  const handleColorToggle = (colorName: string) => {
    const exists = filterState.colors.includes(colorName);
    const updated = exists
      ? filterState.colors.filter((c) => c !== colorName)
      : [...filterState.colors, colorName];
    onFilterChange({ ...filterState, colors: updated });
  };

  // Handle manual price apply
  const handleApplyPrice = (e: React.FormEvent) => {
    e.preventDefault();
    const min = manualMin !== '' ? Number(manualMin) : undefined;
    const max = manualMax !== '' ? Number(manualMax) : undefined;
    onFilterChange({
      ...filterState,
      minPrice: min,
      maxPrice: max,
    });
  };

  // Filter brands based on search input
  const filteredBrands = useMemo(() => {
    if (!facets?.brands) return [];
    if (!brandSearch.trim()) return facets.brands;
    return facets.brands.filter((b) =>
      b.name.toLowerCase().includes(brandSearch.toLowerCase().trim())
    );
  }, [facets?.brands, brandSearch]);

  const sidebarContent = (
    <div className="space-y-6 text-sm">
      {/* Header: Title & Clear All */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E8E8E4]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#1A1A2E]" />
          <span className="font-bold text-gray-900 tracking-wide text-xs uppercase">
            Filters {activeCount > 0 && `(${activeCount})`}
          </span>
        </div>
        {activeCount > 0 && (
          <button
            onClick={onResetAll}
            className="text-xs text-amber-700 hover:text-amber-900 font-semibold flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* 1. CATEGORY FILTER */}
      <div className="border-b border-[#E8E8E4] pb-5">
        <button
          onClick={() => toggleSection('category')}
          className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
        >
          <span>Category</span>
          {openSections.category ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSections.category && (
          <div className="space-y-1.5 pl-1">
            <button
              onClick={() => onFilterChange({ ...filterState, category: 'all' })}
              className={`flex items-center justify-between w-full text-xs py-1 transition ${
                !filterState.category || filterState.category === 'all'
                  ? 'font-bold text-[#1A1A2E]'
                  : 'text-gray-600 hover:text-black'
              }`}
            >
              <span>All Categories</span>
              <span className="text-gray-400">({totalProducts})</span>
            </button>

            {(facets?.categories || []).map((cat) => (
              <button
                key={cat.id || cat.slug}
                onClick={() => onFilterChange({ ...filterState, category: cat.slug })}
                className={`flex items-center justify-between w-full text-xs py-1 transition ${
                  filterState.category === cat.slug
                    ? 'font-bold text-amber-800'
                    : 'text-gray-600 hover:text-black'
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="text-gray-400 text-[11px]">({cat.count})</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2. BRAND FILTER (With Search & Multi-select) */}
      <div className="border-b border-[#E8E8E4] pb-5">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => toggleSection('brand')}
            className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800"
          >
            <span>Brand {filterState.brand.length > 0 && `(${filterState.brand.length})`}</span>
            {openSections.brand ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {openSections.brand && (
          <div className="space-y-2.5">
            {/* Search within brands */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search brands..."
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                className="w-full pl-8 pr-2 py-1 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-lg focus:outline-none focus:border-black transition"
              />
              {brandSearch && (
                <button
                  onClick={() => setBrandSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Brand checkboxes list */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
              {filteredBrands.length === 0 ? (
                <p className="text-xs text-gray-400 py-1">No brands found</p>
              ) : (
                filteredBrands.map((b) => {
                  const isChecked = filterState.brand.includes(b.name);
                  return (
                    <label
                      key={b.name}
                      className="flex items-center justify-between text-xs cursor-pointer py-0.5 hover:text-black group"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleBrandToggle(b.name)}
                          className="w-3.5 h-3.5 rounded border-gray-300 text-[#1A1A2E] focus:ring-black cursor-pointer"
                        />
                        <span className={isChecked ? 'font-semibold text-gray-900' : 'text-gray-600'}>
                          {b.name}
                        </span>
                      </div>
                      <span className="text-gray-400 text-[11px]">({b.count})</span>
                    </label>
                  );
                })
              )}
            </div>

            {filterState.brand.length > 0 && (
              <button
                onClick={() => onFilterChange({ ...filterState, brand: [] })}
                className="text-[11px] text-amber-700 hover:underline pt-1 block"
              >
                Clear Brands
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3. PRICE RANGE FILTER */}
      <div className="border-b border-[#E8E8E4] pb-5">
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
        >
          <span>Price (₹ INR)</span>
          {openSections.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSections.price && (
          <div className="space-y-3">
            {/* Quick Amazon-style Price Brackets */}
            <div className="space-y-1 text-xs text-gray-600">
              <button
                onClick={() => onFilterChange({ ...filterState, minPrice: undefined, maxPrice: 500 })}
                className={`block w-full text-left py-0.5 hover:text-black ${
                  filterState.maxPrice === 500 && filterState.minPrice === undefined ? 'font-bold text-amber-800' : ''
                }`}
              >
                Under ₹500
              </button>
              <button
                onClick={() => onFilterChange({ ...filterState, minPrice: 500, maxPrice: 1000 })}
                className={`block w-full text-left py-0.5 hover:text-black ${
                  filterState.minPrice === 500 && filterState.maxPrice === 1000 ? 'font-bold text-amber-800' : ''
                }`}
              >
                ₹500 – ₹1,000
              </button>
              <button
                onClick={() => onFilterChange({ ...filterState, minPrice: 1000, maxPrice: 2500 })}
                className={`block w-full text-left py-0.5 hover:text-black ${
                  filterState.minPrice === 1000 && filterState.maxPrice === 2500 ? 'font-bold text-amber-800' : ''
                }`}
              >
                ₹1,000 – ₹2,500
              </button>
              <button
                onClick={() => onFilterChange({ ...filterState, minPrice: 2500, maxPrice: 5000 })}
                className={`block w-full text-left py-0.5 hover:text-black ${
                  filterState.minPrice === 2500 && filterState.maxPrice === 5000 ? 'font-bold text-amber-800' : ''
                }`}
              >
                ₹2,500 – ₹5,000
              </button>
              <button
                onClick={() => onFilterChange({ ...filterState, minPrice: 5000, maxPrice: undefined })}
                className={`block w-full text-left py-0.5 hover:text-black ${
                  filterState.minPrice === 5000 && filterState.maxPrice === undefined ? 'font-bold text-amber-800' : ''
                }`}
              >
                ₹5,000 & Above
              </button>
            </div>

            {/* Manual Min / Max Input Form */}
            <form onSubmit={handleApplyPrice} className="pt-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                  <input
                    type="number"
                    placeholder="Min"
                    value={manualMin}
                    onChange={(e) => setManualMin(e.target.value)}
                    className="w-full pl-6 pr-2 py-1 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-lg focus:outline-none focus:border-black"
                  />
                </div>
                <span className="text-gray-400 text-xs">–</span>
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={manualMax}
                    onChange={(e) => setManualMax(e.target.value)}
                    className="w-full pl-6 pr-2 py-1 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-lg focus:outline-none focus:border-black"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1 bg-[#1A1A2E] text-white text-xs font-semibold rounded-lg hover:bg-black transition"
                >
                  Go
                </button>
              </div>
            </form>

            {(filterState.minPrice !== undefined || filterState.maxPrice !== undefined) && (
              <button
                onClick={() => {
                  setManualMin('');
                  setManualMax('');
                  onFilterChange({ ...filterState, minPrice: undefined, maxPrice: undefined });
                }}
                className="text-[11px] text-amber-700 hover:underline pt-0.5 block"
              >
                Clear Price Filter
              </button>
            )}
          </div>
        )}
      </div>

      {/* 4. CUSTOMER RATINGS (4★ & Up, 3★ & Up, etc.) */}
      <div className="border-b border-[#E8E8E4] pb-5">
        <button
          onClick={() => toggleSection('rating')}
          className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
        >
          <span>Customer Reviews</span>
          {openSections.rating ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSections.rating && (
          <div className="space-y-1.5 text-xs">
            {[4, 3, 2, 1].map((stars) => {
              const isSelected = filterState.rating === stars;
              const facetItem = facets?.ratings?.find((r) => r.stars === stars);
              return (
                <button
                  key={stars}
                  onClick={() =>
                    onFilterChange({
                      ...filterState,
                      rating: isSelected ? undefined : stars,
                    })
                  }
                  className={`flex items-center justify-between w-full py-1 text-left group ${
                    isSelected ? 'font-bold text-amber-900' : 'text-gray-700 hover:text-black'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <div className="flex text-amber-400">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i <= stars ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs">& Up</span>
                  </div>
                  {facetItem && (
                    <span className="text-gray-400 text-[11px]">({facetItem.count})</span>
                  )}
                </button>
              );
            })}

            {filterState.rating && (
              <button
                onClick={() => onFilterChange({ ...filterState, rating: undefined })}
                className="text-[11px] text-amber-700 hover:underline pt-1 block"
              >
                Clear Rating
              </button>
            )}
          </div>
        )}
      </div>

      {/* 5. SIZES FILTER (Pills) */}
      {facets?.sizes && facets.sizes.length > 0 && (
        <div className="border-b border-[#E8E8E4] pb-5">
          <button
            onClick={() => toggleSection('size')}
            className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
          >
            <span>Size {filterState.sizes.length > 0 && `(${filterState.sizes.length})`}</span>
            {openSections.size ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {openSections.size && (
            <div>
              <div className="flex flex-wrap gap-1.5">
                {facets.sizes.map((s) => {
                  const isChecked = filterState.sizes.includes(s.name);
                  return (
                    <button
                      key={s.name}
                      onClick={() => handleSizeToggle(s.name)}
                      className={`px-2.5 py-1 text-xs rounded-lg border font-medium transition ${
                        isChecked
                          ? 'bg-[#1A1A2E] text-white border-[#1A1A2E]'
                          : 'bg-[#FAFAF8] text-gray-700 border-[#E8E8E4] hover:border-black'
                      }`}
                    >
                      {s.name} <span className="opacity-70 text-[10px]">({s.count})</span>
                    </button>
                  );
                })}
              </div>

              {filterState.sizes.length > 0 && (
                <button
                  onClick={() => onFilterChange({ ...filterState, sizes: [] })}
                  className="text-[11px] text-amber-700 hover:underline pt-2 block"
                >
                  Clear Sizes
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 6. COLOUR FILTER */}
      {facets?.colors && facets.colors.length > 0 && (
        <div className="border-b border-[#E8E8E4] pb-5">
          <button
            onClick={() => toggleSection('color')}
            className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
          >
            <span>Colour {filterState.colors.length > 0 && `(${filterState.colors.length})`}</span>
            {openSections.color ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {openSections.color && (
            <div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
                {facets.colors.map((c) => {
                  const isChecked = filterState.colors.includes(c.name);
                  return (
                    <label
                      key={c.name}
                      className="flex items-center justify-between text-xs cursor-pointer py-0.5 hover:text-black"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleColorToggle(c.name)}
                          className="w-3.5 h-3.5 rounded border-gray-300 text-[#1A1A2E] focus:ring-black cursor-pointer"
                        />
                        <span className={isChecked ? 'font-semibold text-gray-900' : 'text-gray-600'}>
                          {c.name}
                        </span>
                      </div>
                      <span className="text-gray-400 text-[11px]">({c.count})</span>
                    </label>
                  );
                })}
              </div>

              {filterState.colors.length > 0 && (
                <button
                  onClick={() => onFilterChange({ ...filterState, colors: [] })}
                  className="text-[11px] text-amber-700 hover:underline pt-2 block"
                >
                  Clear Colours
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 7. AVAILABILITY & DELIVERY */}
      <div className="border-b border-[#E8E8E4] pb-5">
        <button
          onClick={() => toggleSection('availability')}
          className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
        >
          <span>Availability & Delivery</span>
          {openSections.availability ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSections.availability && (
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="availability"
                checked={!filterState.availability || filterState.availability === 'all'}
                onChange={() => onFilterChange({ ...filterState, availability: 'all' })}
                className="text-[#1A1A2E] focus:ring-black"
              />
              <span className="text-gray-700">All Items</span>
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  name="availability"
                  checked={filterState.availability === 'in-stock'}
                  onChange={() => onFilterChange({ ...filterState, availability: 'in-stock' })}
                  className="text-[#1A1A2E] focus:ring-black"
                />
                <span className="text-gray-700 font-medium">In Stock Only</span>
              </div>
              {facets?.availability && (
                <span className="text-gray-400 text-[11px]">({facets.availability.inStock})</span>
              )}
            </label>

            {/* Delivery Pin Code Checker */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                Deliver to PIN code
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="e.g. 560038"
                  value={pinCodeInput}
                  onChange={(e) => {
                    setPinCodeInput(e.target.value.replace(/\D/g, ''));
                    setPinVerified(false);
                  }}
                  className="w-28 px-2 py-1 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-lg focus:outline-none focus:border-black"
                />
                <button
                  onClick={() => {
                    if (pinCodeInput.length === 6) {
                      setPinVerified(true);
                      onFilterChange({ ...filterState, pinCode: pinCodeInput });
                    }
                  }}
                  className="px-2.5 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-semibold rounded-lg transition"
                >
                  Check
                </button>
              </div>
              {pinVerified && (
                <p className="text-[11px] text-emerald-700 font-medium mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Express & standard delivery available</span>
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 8. DEALS & DISCOUNTS */}
      <div className="pb-3">
        <button
          onClick={() => toggleSection('discount')}
          className="flex items-center justify-between w-full font-bold text-xs uppercase tracking-wider text-gray-800 mb-3"
        >
          <span>Deals & Discounts</span>
          {openSections.discount ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {openSections.discount && (
          <div className="space-y-1.5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer pb-1">
              <input
                type="checkbox"
                checked={Boolean(filterState.dealsOnly)}
                onChange={(e) => onFilterChange({ ...filterState, dealsOnly: e.target.checked })}
                className="w-3.5 h-3.5 rounded border-gray-300 text-[#1A1A2E] focus:ring-black"
              />
              <span className="font-semibold text-rose-700 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Today's Limited Deals</span>
              </span>
            </label>

            {[10, 25, 40, 50].map((disc) => {
              const isSelected = filterState.discount === disc;
              return (
                <button
                  key={disc}
                  onClick={() =>
                    onFilterChange({
                      ...filterState,
                      discount: isSelected ? undefined : disc,
                    })
                  }
                  className={`block w-full text-left py-0.5 hover:text-black ${
                    isSelected ? 'font-bold text-amber-800' : 'text-gray-600'
                  }`}
                >
                  {disc}% Off or more
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Filter Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 sticky top-24 self-start bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm max-h-[calc(100vh-120px)] overflow-y-auto scrollbar-thin">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-in Filter Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobileDrawer}
          />

          {/* Drawer content */}
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Drawer Header */}
            <div className="p-4 border-b border-[#E8E8E4] flex items-center justify-between bg-[#FAFAF8]">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#1A1A2E]" />
                <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wide">
                  Filter Products {activeCount > 0 && `(${activeCount})`}
                </h3>
              </div>
              <button
                onClick={onCloseMobileDrawer}
                className="p-1 text-gray-500 hover:text-black rounded-lg hover:bg-gray-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
              {sidebarContent}
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-[#E8E8E4] bg-[#FAFAF8] flex gap-3">
              <button
                onClick={() => {
                  onResetAll();
                  if (onCloseMobileDrawer) onCloseMobileDrawer();
                }}
                className="flex-1 py-2.5 border border-gray-300 text-gray-700 font-semibold text-xs rounded-xl hover:bg-gray-100 transition"
              >
                Reset All
              </button>
              <button
                onClick={onCloseMobileDrawer}
                className="flex-1 py-2.5 bg-[#1A1A2E] text-white font-semibold text-xs rounded-xl hover:bg-black transition shadow-sm"
              >
                Apply Filters ({totalProducts})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
