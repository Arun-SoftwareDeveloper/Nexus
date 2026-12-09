'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Star,
  Heart,
  ShoppingBag,
  Sparkles,
  Truck,
  Check,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { AiFitStudio, isTryOnEligible } from '@/components/AiFitStudio';

interface ProductCardProps {
  product: any;
  viewMode?: 'grid' | 'list';
  onAddToCart?: (productId: string, size?: string) => void;
  onToggleWishlist?: (productId: string) => void;
  isWishlisted?: boolean;
}

export default function AmazonProductCard({
  product,
  viewMode = 'grid',
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number | null>(null);

  const productImages = Array.isArray(product.images) && product.images.length > 0
    ? product.images.map((img: any) => (typeof img === 'string' ? img : img.url)).filter(Boolean)
    : [product.image || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600'];

  const primaryImage =
    productImages[0] ||
    product.image ||
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600';
  const secondaryImage =
    productImages[1] ||
    product.variants?.[0]?.images?.[0] ||
    primaryImage;

  const currentDisplayImage = activeImageIdx !== null
    ? productImages[activeImageIdx] || primaryImage
    : isHovered
    ? secondaryImage
    : primaryImage;

  const currentPrice = product.price || (product.variants?.[0]?.price ? product.variants[0].price / 100 : 4999);
  const comparePrice =
    product.compareAtPrice ||
    (product.variants?.[0]?.compareAtPrice ? product.variants[0].compareAtPrice / 100 : undefined);

  const discount =
    product.discountPercentage ||
    (comparePrice && comparePrice > currentPrice
      ? Math.round(((comparePrice - currentPrice) / comparePrice) * 100)
      : 0);

  const rating = product.averageRating || 4.4;
  const reviewCount = product.reviewCount || 42;
  const inStock = product.isAvailable !== false && (product.stock === undefined || product.stock > 0);

  // Badge logic
  const isBestSeller = product.totalSold && product.totalSold > 50;
  const isChoice = product.isFeatured || rating >= 4.5;
  const isLimitedDeal = discount >= 25;

  const canTryOn = isTryOnEligible(product);

  const handleAdd = async () => {
    const productId = product.id || product._id;
    const variantId = product.variants?.[0]?._id || product.variants?.[0]?.sku || '';

    if (onAddToCart) {
      onAddToCart(productId, selectedSize);
    } else if (productId) {
      try {
        const sessionId =
          typeof window !== 'undefined'
            ? localStorage.getItem('nexus_session_id') || 'cart_demo_session'
            : 'cart_demo_session';
        await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-session-id': sessionId,
          },
          credentials: 'include',
          body: JSON.stringify({
            productId,
            variantId,
            size: selectedSize,
            quantity: 1,
          }),
        });
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('cart-change'));
          window.dispatchEvent(new Event('nexus-cart-updated'));
        }
      } catch (err) {
        console.warn('Add to bag notice:', err);
      }
    }
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  if (viewMode === 'list') {
    return (
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col sm:flex-row gap-5 hover:shadow-md transition group relative">
        {/* Product Image */}
        <div className="relative w-full sm:w-48 h-56 flex-shrink-0 bg-[#FAFAF8] rounded-xl overflow-hidden">
          <Link href={`/products/${product.slug}`}>
            <img
              src={primaryImage}
              alt={product.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
            />
          </Link>
          {discount > 0 && (
            <span className="absolute top-2 left-2 px-2 py-0.5 bg-rose-600 text-white font-bold text-[10px] rounded-md uppercase tracking-wider">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* List Details */}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                {product.brand || 'NEXUS'}
              </span>
              {isBestSeller && (
                <span className="px-2 py-0.5 bg-amber-500 text-white font-bold text-[9px] rounded uppercase">
                  Best Seller
                </span>
              )}
            </div>

            <Link href={`/products/${product.slug}`}>
              <h3 className="font-bold text-gray-900 text-base hover:text-amber-800 transition line-clamp-1 mb-1.5">
                {product.title}
              </h3>
            </Link>

            {/* Ratings */}
            <div className="flex items-center gap-2 mb-2 text-xs">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-gray-700">{rating.toFixed(1)}</span>
              <span className="text-gray-400">({reviewCount.toLocaleString()})</span>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-xl font-extrabold text-gray-900">
                ₹{currentPrice.toLocaleString('en-IN')}
              </span>
              {comparePrice && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{comparePrice.toLocaleString('en-IN')}
                </span>
              )}
              {discount > 0 && (
                <span className="text-xs font-bold text-rose-600">({discount}% off)</span>
              )}
            </div>

            {/* Delivery Promise */}
            <p className="text-xs text-emerald-800 font-medium flex items-center gap-1.5 mb-2">
              <Truck className="w-3.5 h-3.5" />
              <span>FREE Delivery Tomorrow with Prime</span>
            </p>

            <p className="text-xs text-gray-500 line-clamp-2 mb-3">
              {product.shortDescription || product.description}
            </p>
          </div>

          {/* List Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#E8E8E4]">
            <button
              onClick={handleAdd}
              disabled={!inStock}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                addedAnimation
                  ? 'bg-emerald-600 text-white'
                  : inStock
                  ? 'bg-[#1A1A2E] text-white hover:bg-black'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {addedAnimation ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
              <span>{addedAnimation ? 'Added to Bag' : inStock ? 'Add to Bag' : 'Out of Stock'}</span>
            </button>

            {canTryOn && (
              <button
                onClick={() => setIsTryOnOpen(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FAFAF8] text-[#1A1A2E] border border-[#E8E8E4] hover:border-black flex items-center gap-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>AI Try On</span>
              </button>
            )}

            <button
              onClick={() => onToggleWishlist && onToggleWishlist(product.id || product._id)}
              className="p-2 text-gray-400 hover:text-rose-500 rounded-xl hover:bg-rose-50 transition"
              title="Add to Wishlist"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>
        </div>

        {canTryOn && (
          <AiFitStudio
            isOpen={isTryOnOpen}
            onClose={() => setIsTryOnOpen(false)}
            product={product}
          />
        )}
      </div>
    );
  }

  // Grid View Card
  return (
    <div
      className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden flex flex-col justify-between hover:shadow-lg transition duration-300 group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Area */}
      <div className="relative aspect-[3/4] bg-[#FAFAF8] overflow-hidden">
        <Link href={`/products/${product.slug}`}>
          <img
            src={currentDisplayImage}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Carousel Dots on Card Hover / Mobile View */}
        {productImages.length > 1 && (
          <div className="absolute top-3 left-0 right-0 flex justify-center gap-1.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity z-10 px-2 pointer-events-auto">
            {productImages.slice(0, 4).map((_: unknown, idx: number) => {
              const isSelected = activeImageIdx === idx || (activeImageIdx === null && isHovered && idx === 1) || (activeImageIdx === null && !isHovered && idx === 0);
              return (
                <button
                  key={idx}
                  type="button"
                  onMouseEnter={() => setActiveImageIdx(idx)}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveImageIdx(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isSelected ? 'w-5 bg-white shadow-md' : 'w-1.5 bg-white/60 hover:bg-white'
                  }`}
                  aria-label={`View image ${idx + 1}`}
                />
              );
            })}
          </div>
        )}

        {/* Amazon-Style Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 items-start">
          {isBestSeller && (
            <span className="px-2 py-0.5 bg-amber-500 text-white font-extrabold text-[9px] rounded-sm uppercase tracking-wider shadow-2xs">
              #1 Best Seller
            </span>
          )}
          {isChoice && !isBestSeller && (
            <span className="px-2 py-0.5 bg-[#1A1A2E] text-white font-bold text-[9px] rounded-sm uppercase tracking-wider shadow-2xs flex items-center gap-1">
              <span className="text-amber-400">NEXUS's</span> Choice
            </span>
          )}
          {isLimitedDeal && (
            <span className="px-2 py-0.5 bg-rose-600 text-white font-extrabold text-[9px] rounded-sm uppercase tracking-wider">
              Limited Time Deal
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={() => onToggleWishlist && onToggleWishlist(product.id || product._id)}
          className="absolute top-2.5 right-2.5 p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-500 hover:text-rose-500 shadow-sm transition"
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Quick AI Try On Pill */}
        {canTryOn && (
          <button
            onClick={() => setIsTryOnOpen(true)}
            className="absolute bottom-2.5 left-2.5 right-2.5 py-1.5 bg-white/95 backdrop-blur-md border border-[#E8E8E4] rounded-xl text-[11px] font-bold text-[#1A1A2E] shadow-sm hover:bg-[#1A1A2E] hover:text-white flex items-center justify-center gap-1.5 transition opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>AI Virtual Fit Studio</span>
          </button>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
            <span>{product.brand || 'NEXUS'}</span>
            <span>{product.category}</span>
          </div>

          {/* Title */}
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-bold text-gray-900 text-sm hover:text-amber-800 transition line-clamp-1 mb-1.5">
              {product.title}
            </h3>
          </Link>

          {/* Star Rating */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex text-amber-400">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-gray-700">{rating.toFixed(1)}</span>
            <span className="text-[11px] text-gray-400">({reviewCount})</span>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-base font-extrabold text-gray-900">
              ₹{currentPrice.toLocaleString('en-IN')}
            </span>
            {comparePrice && (
              <span className="text-xs text-gray-400 line-through">
                ₹{comparePrice.toLocaleString('en-IN')}
              </span>
            )}
            {discount > 0 && (
              <span className="text-xs font-bold text-rose-600">({discount}% off)</span>
            )}
          </div>

          {/* Delivery Promise */}
          <p className="text-[11px] text-emerald-800 font-medium flex items-center gap-1 mb-3">
            <Truck className="w-3 h-3" />
            <span>FREE Delivery Tomorrow</span>
          </p>
        </div>

        {/* Add to Bag Button */}
        <button
          onClick={handleAdd}
          disabled={!inStock}
          className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            addedAnimation
              ? 'bg-emerald-600 text-white'
              : inStock
              ? 'bg-[#1A1A2E] text-white hover:bg-black shadow-sm'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {addedAnimation ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
          <span>{addedAnimation ? 'Added to Bag' : inStock ? 'Add to Bag' : 'Out of Stock'}</span>
        </button>
      </div>

      {canTryOn && (
        <AiFitStudio
          isOpen={isTryOnOpen}
          onClose={() => setIsTryOnOpen(false)}
          product={product}
        />
      )}
    </div>
  );
}
