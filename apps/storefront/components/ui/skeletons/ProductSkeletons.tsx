'use client';

import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs flex flex-col justify-between animate-pulse">
      {/* Image Skeleton */}
      <div className="relative aspect-square w-full bg-gray-200" />

      {/* Body Skeleton */}
      <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {/* Brand & Badge */}
          <div className="flex items-center justify-between">
            <div className="h-3 w-16 bg-gray-200 rounded" />
            <div className="h-3 w-10 bg-gray-200 rounded" />
          </div>

          {/* Title - 2 lines */}
          <div className="space-y-1.5">
            <div className="h-3.5 w-full bg-gray-200 rounded" />
            <div className="h-3.5 w-3/4 bg-gray-200 rounded" />
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1.5 pt-1">
            <div className="h-3 w-20 bg-gray-200 rounded" />
            <div className="h-3 w-8 bg-gray-200 rounded" />
          </div>
        </div>

        {/* Price & Add to Cart */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="space-y-1">
            <div className="h-4 w-20 bg-gray-200 rounded" />
            <div className="h-2.5 w-12 bg-gray-200 rounded" />
          </div>
          <div className="h-8 w-24 bg-gray-200 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-3.5 w-64 bg-gray-200 rounded mb-6" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Gallery Skeleton (5 cols) */}
        <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3">
          <div className="flex sm:flex-col gap-2 overflow-x-auto">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0" />
            ))}
          </div>
          <div className="flex-1 aspect-square bg-gray-200 rounded-xl" />
        </div>

        {/* Middle: Details Skeleton (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="h-3.5 w-24 bg-gray-200 rounded" />
          <div className="h-6 w-full bg-gray-200 rounded" />
          <div className="h-6 w-4/5 bg-gray-200 rounded" />
          <div className="h-4 w-32 bg-gray-200 rounded" />

          <div className="py-4 border-y border-gray-200 space-y-2">
            <div className="h-7 w-36 bg-gray-200 rounded" />
            <div className="h-3 w-48 bg-gray-200 rounded" />
          </div>

          {/* Variants Skeleton */}
          <div className="space-y-2 pt-2">
            <div className="h-3.5 w-20 bg-gray-200 rounded" />
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-9 w-12 bg-gray-200 rounded-lg" />
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-3">
            <div className="h-3.5 w-full bg-gray-200 rounded" />
            <div className="h-3.5 w-5/6 bg-gray-200 rounded" />
            <div className="h-3.5 w-4/6 bg-gray-200 rounded" />
          </div>
        </div>

        {/* Right: Buy Box Skeleton (3 cols) */}
        <div className="lg:col-span-3 p-5 rounded-2xl border border-gray-200 bg-white space-y-4">
          <div className="h-6 w-28 bg-gray-200 rounded" />
          <div className="h-3.5 w-40 bg-gray-200 rounded" />
          <div className="h-3.5 w-32 bg-gray-200 rounded" />
          <div className="h-10 w-full bg-gray-200 rounded-xl mt-4" />
          <div className="h-10 w-full bg-gray-200 rounded-xl" />
          <div className="h-10 w-full bg-gray-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function AccountHubSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse space-y-6">
      <div className="h-8 w-48 bg-gray-200 rounded" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="p-6 bg-white rounded-2xl border border-gray-200 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-gray-200 flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 bg-gray-200 rounded" />
              <div className="h-3 w-full bg-gray-200 rounded" />
              <div className="h-3 w-3/4 bg-gray-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
