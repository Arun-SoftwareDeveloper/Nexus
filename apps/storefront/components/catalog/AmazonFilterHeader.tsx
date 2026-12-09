'use client';

import React from 'react';
import {
  X,
  SlidersHorizontal,
  LayoutGrid,
  List,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { FilterState } from './AmazonFilterSidebar';

interface AmazonFilterHeaderProps {
  total: number;
  startIndex: number;
  endIndex: number;
  searchQuery?: string;
  categoryName?: string;
  sort: string;
  onSortChange: (newSort: string) => void;
  filterState: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onResetAll: () => void;
  onOpenMobileDrawer: () => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  browsingMode?: 'paginated' | 'infinite';
  onBrowsingModeChange?: (mode: 'paginated' | 'infinite') => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
}

export default function AmazonFilterHeader({
  total,
  startIndex,
  endIndex,
  searchQuery,
  categoryName,
  sort,
  onSortChange,
  filterState,
  onFilterChange,
  onResetAll,
  onOpenMobileDrawer,
  viewMode,
  onViewModeChange,
  browsingMode = 'paginated',
  onBrowsingModeChange,
  pageSize = 24,
  onPageSizeChange,
}: AmazonFilterHeaderProps) {
  // Build active filter chips
  const chips: Array<{ id: string; label: string; onRemove: () => void }> = [];

  if (filterState.category && filterState.category !== 'all') {
    chips.push({
      id: 'cat',
      label: `Category: ${categoryName || filterState.category}`,
      onRemove: () => onFilterChange({ ...filterState, category: 'all' }),
    });
  }

  filterState.brand.forEach((b) => {
    chips.push({
      id: `brand_${b}`,
      label: `Brand: ${b}`,
      onRemove: () =>
        onFilterChange({
          ...filterState,
          brand: filterState.brand.filter((item) => item !== b),
        }),
    });
  });

  if (filterState.minPrice !== undefined || filterState.maxPrice !== undefined) {
    const minText = filterState.minPrice !== undefined ? `₹${filterState.minPrice}` : '₹0';
    const maxText = filterState.maxPrice !== undefined ? `₹${filterState.maxPrice}` : 'Above';
    chips.push({
      id: 'price',
      label: `Price: ${minText} – ${maxText}`,
      onRemove: () =>
        onFilterChange({ ...filterState, minPrice: undefined, maxPrice: undefined }),
    });
  }

  if (filterState.rating) {
    chips.push({
      id: 'rating',
      label: `${filterState.rating}★ & Above`,
      onRemove: () => onFilterChange({ ...filterState, rating: undefined }),
    });
  }

  if (filterState.availability === 'in-stock') {
    chips.push({
      id: 'avail',
      label: 'In Stock Only',
      onRemove: () => onFilterChange({ ...filterState, availability: 'all' }),
    });
  }

  filterState.sizes.forEach((s) => {
    chips.push({
      id: `size_${s}`,
      label: `Size: ${s}`,
      onRemove: () =>
        onFilterChange({
          ...filterState,
          sizes: filterState.sizes.filter((item) => item !== s),
        }),
    });
  });

  filterState.colors.forEach((c) => {
    chips.push({
      id: `color_${c}`,
      label: `Color: ${c}`,
      onRemove: () =>
        onFilterChange({
          ...filterState,
          colors: filterState.colors.filter((item) => item !== c),
        }),
    });
  });

  if (filterState.discount) {
    chips.push({
      id: 'discount',
      label: `${filterState.discount}% Off or More`,
      onRemove: () => onFilterChange({ ...filterState, discount: undefined }),
    });
  }

  if (filterState.dealsOnly) {
    chips.push({
      id: 'deals',
      label: "Today's Limited Deals",
      onRemove: () => onFilterChange({ ...filterState, dealsOnly: false }),
    });
  }

  if (filterState.pinCode) {
    chips.push({
      id: 'pincode',
      label: `PIN: ${filterState.pinCode}`,
      onRemove: () => onFilterChange({ ...filterState, pinCode: undefined }),
    });
  }

  return (
    <div className="space-y-3 mb-6">
      {/* Top Bar: Results Count, Mobile Filter Trigger, Sort Dropdown & View Mode */}
      <div className="bg-white p-3.5 rounded-2xl border border-[#E8E8E4] flex flex-wrap items-center justify-between gap-3 shadow-sm">
        {/* Left: Results Counter */}
        <div className="text-xs text-gray-700">
          {total > 0 ? (
            <span>
              Showing <span className="font-bold text-gray-900">{startIndex}–{endIndex}</span> of{' '}
              <span className="font-bold text-gray-900">{total}</span> results{' '}
              {searchQuery && (
                <span>
                  for <span className="font-bold text-amber-900">"{searchQuery}"</span>
                </span>
              )}
            </span>
          ) : (
            <span className="text-gray-500">No matching products found</span>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 ml-auto">
          {/* Mobile Filter Button */}
          <button
            onClick={onOpenMobileDrawer}
            className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A2E] text-white text-xs font-semibold rounded-xl shadow-sm hover:bg-black transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters {chips.length > 0 && `(${chips.length})`}</span>
          </button>

          {/* Page Size Selector */}
          {onPageSizeChange && (
            <div className="hidden md:flex items-center gap-1 text-xs text-gray-500">
              <span>Show:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="text-xs font-semibold bg-[#FAFAF8] text-gray-900 border border-[#E8E8E4] px-2 py-1.5 rounded-xl cursor-pointer"
              >
                <option value={12}>12</option>
                <option value={16}>16</option>
                <option value={24}>24</option>
                <option value={48}>48</option>
                <option value={60}>60</option>
              </select>
            </div>
          )}

          {/* Browsing Mode Selector */}
          {onBrowsingModeChange && (
            <div className="hidden lg:flex items-center gap-1 border border-[#E8E8E4] rounded-xl p-0.5 bg-[#FAFAF8] text-[11px] font-semibold">
              <button
                onClick={() => onBrowsingModeChange('paginated')}
                className={`px-2.5 py-1 rounded-lg transition ${
                  browsingMode === 'paginated'
                    ? 'bg-white shadow-2xs text-[#1A1A2E]'
                    : 'text-gray-500 hover:text-black'
                }`}
              >
                Pages
              </button>
              <button
                onClick={() => onBrowsingModeChange('infinite')}
                className={`px-2.5 py-1 rounded-lg transition ${
                  browsingMode === 'infinite'
                    ? 'bg-white shadow-2xs text-[#1A1A2E]'
                    : 'text-gray-500 hover:text-black'
                }`}
              >
                Infinite
              </button>
            </div>
          )}

          {/* Amazon-Style Sort Dropdown */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-gray-500 hidden sm:inline">Sort by:</span>
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                className="appearance-none text-xs font-semibold bg-[#FAFAF8] text-gray-900 border border-[#E8E8E4] pl-3 pr-8 py-1.5 rounded-xl focus:outline-none focus:border-black cursor-pointer shadow-2xs"
              >
                <option value="featured">Featured</option>
                <option value="relevance">Relevance</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="customer-rating">Avg. Customer Review</option>
                <option value="most-reviewed">Most Reviewed</option>
                <option value="newest">Newest Arrivals</option>
                <option value="best-selling">Best Sellers</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Grid / List View Toggle */}
          <div className="hidden sm:flex items-center border border-[#E8E8E4] rounded-xl p-0.5 bg-[#FAFAF8]">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'grid'
                  ? 'bg-white shadow-2xs text-[#1A1A2E]'
                  : 'text-gray-400 hover:text-black'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'list'
                  ? 'bg-white shadow-2xs text-[#1A1A2E]'
                  : 'text-gray-400 hover:text-black'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips Bar */}
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider text-[10px]">
            Active:
          </span>
          {chips.map((chip) => (
            <span
              key={chip.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-[#FAFAF8] border border-[#E8E8E4] text-gray-800 shadow-2xs hover:border-gray-400 transition"
            >
              <span className="font-medium">{chip.label}</span>
              <button
                onClick={chip.onRemove}
                className="p-0.5 text-gray-400 hover:text-black rounded-full hover:bg-gray-200"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <button
            onClick={onResetAll}
            className="text-xs text-amber-800 hover:underline font-semibold ml-2"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
