'use client';

import React, { Suspense } from 'react';
import ProductsCatalogPage from '../products/page';

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAF8] flex items-center justify-center">Loading search results...</div>}>
      <ProductsCatalogPage />
    </Suspense>
  );
}
