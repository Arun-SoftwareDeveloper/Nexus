'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Trash2, Truck, ArrowLeft, Tag, Check, AlertCircle } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import { ApiClient } from '@/lib/api-client';

interface CartItem {
  productId: string;
  variantId: string;
  sku: string;
  title: string;
  image: string;
  attributeCombination?: Record<string, string>;
  quantity: number;
  price: number; // in paise
  compareAtPrice?: number;
  subtotal: number;
}

interface CartData {
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingEstimate: number;
  taxAmount: number;
  total: number;
  appliedCoupon?: {
    code: string;
    discountType: string;
    discountAmount: number;
  };
}

export default function CartPage() {
  const [cart, setCart] = useState<CartData>({
    items: [],
    subtotal: 0,
    discountAmount: 0,
    shippingEstimate: 0,
    taxAmount: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [updatingVariant, setUpdatingVariant] = useState<string | null>(null);
  const [includeGiftNote, setIncludeGiftNote] = useState(false);
  const [giftNoteMessage, setGiftNoteMessage] = useState('');

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    const res = await ApiClient.get<CartData>('/api/cart');
    if (res.success && res.data) {
      setCart({
        items: res.data.items || [],
        subtotal: res.data.subtotal || 0,
        discountAmount: res.data.discountAmount || 0,
        shippingEstimate: res.data.shippingEstimate || 0,
        taxAmount: res.data.taxAmount || 0,
        total: res.data.total || 0,
        appliedCoupon: res.data.appliedCoupon,
      });
      if (res.data.appliedCoupon?.code) {
        setCouponCode(res.data.appliedCoupon.code);
      }
    }
    setLoading(false);
  };

  const handleQuantity = async (variantId: string, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    setUpdatingVariant(variantId);

    if (newQty <= 0) {
      await handleRemove(variantId);
      setUpdatingVariant(null);
      return;
    }

    const res = await ApiClient.put('/api/cart', { variantId, quantity: newQty });
    if (res.success && res.data) {
      setCart(res.data);
    }
    setUpdatingVariant(null);
  };

  const handleRemove = async (variantId: string) => {
    setUpdatingVariant(variantId);
    const res = await ApiClient.delete(`/api/cart?variantId=${encodeURIComponent(variantId)}`);
    if (res.success && res.data) {
      setCart(res.data);
    }
    setUpdatingVariant(null);
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setCouponLoading(true);
    setCouponError(null);
    setCouponMessage(null);

    const res = await ApiClient.post('/api/me/cart/coupon', { code: couponCode.trim() });
    if (res.success && res.data) {
      setCart(res.data);
      setCouponMessage(`Privilege code ${couponCode.toUpperCase()} applied!`);
    } else {
      setCouponError(res.error?.message || 'Invalid or non-applicable coupon code.');
    }
    setCouponLoading(false);
  };

  const subtotalRupees = cart.subtotal / 100;
  const shippingRupees = cart.shippingEstimate / 100;
  const discountRupees = cart.discountAmount / 100;
  const totalRupees = cart.total / 100;
  const totalQuantity = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader cartCount={totalQuantity} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 flex-1 w-full space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E8E8E4]">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Shopping Bag</h1>
            <p className="text-xs text-gray-500 mt-1">
              {cart.items.length === 0
                ? 'Your shopping bag is currently empty'
                : `${totalQuantity} bespoke tailored garment${totalQuantity > 1 ? 's' : ''} reserved in your session`}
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

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-[#1A1A2E] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-gray-500">Retrieving your private shopping bag...</p>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8E8E4] p-16 text-center max-w-md mx-auto space-y-4 shadow-xs">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
            <h2 className="font-serif text-xl font-bold text-[#1A1A2E]">Your Bag is Empty</h2>
            <p className="text-xs text-gray-500 leading-relaxed">
              Explore our seasonal tailored collection and discover handcrafted Italian wools and fine cashmere.
            </p>
            <div className="pt-2">
              <Link
                href="/shop"
                className="inline-block px-8 py-3 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
              >
                Discover Catalog
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Items Column (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-2xl border border-[#E8E8E4] divide-y divide-[#E8E8E4] shadow-xs">
                {cart.items.map((item) => (
                  <div key={item.variantId} className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <div className="w-16 sm:w-20 h-20 sm:h-24 bg-[#F4F4F0] rounded-xl overflow-hidden shrink-0 border border-[#E8E8E4]">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <Link href={`/products/${item.productId}`} className="hover:underline">
                          <h3 className="font-serif text-sm sm:text-base font-bold text-[#1A1A2E] truncate">{item.title}</h3>
                        </Link>
                        <p className="text-xs text-gray-500">
                          SKU: <span className="font-mono">{item.sku}</span>
                        </p>
                        <p className="text-xs font-semibold text-[#1A1A2E]">
                          ₹{(item.price / 100).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#E8E8E4]">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#E8E8E4] rounded-xl bg-[#FAFAF8]">
                        <button
                          onClick={() => handleQuantity(item.variantId, item.quantity, -1)}
                          disabled={updatingVariant === item.variantId}
                          className="px-3 py-1.5 text-xs text-gray-500 hover:text-black transition disabled:opacity-50"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-bold text-[#1A1A2E]">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantity(item.variantId, item.quantity, 1)}
                          disabled={updatingVariant === item.variantId || item.quantity >= 10}
                          className="px-3 py-1.5 text-xs text-gray-500 hover:text-black transition disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-serif text-sm font-bold text-[#1A1A2E]">
                          ₹{(item.subtotal / 100).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        onClick={() => handleRemove(item.variantId)}
                        disabled={updatingVariant === item.variantId}
                        className="p-2 text-gray-400 hover:text-red-600 transition rounded-lg hover:bg-gray-100"
                        title="Remove garment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Free Shipping Strip */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-center gap-3 text-xs text-amber-900">
                <Truck className="w-4 h-4 text-[#E8C547] shrink-0" />
                <span>
                  {shippingRupees === 0
                    ? 'Complimentary Express Domestic Shipping unlocked for this order!'
                    : `Add ₹${Math.max(0, 999 - subtotalRupees).toLocaleString('en-IN')} more to unlock Complimentary Express Shipping across India.`}
                </span>
              </div>
            </div>

            {/* Order Summary Column (4 cols) */}
            <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-xs space-y-6">
              <h2 className="font-serif text-lg font-bold text-[#1A1A2E] pb-3 border-b border-[#E8E8E4]">
                Order Summary
              </h2>

              {/* Privilege Code Box */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="text-xs font-medium text-gray-700 block">Privilege Code</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="SAVE10"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono uppercase focus:outline-none focus:border-[#1A1A2E]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={couponLoading}
                    className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition disabled:opacity-50"
                  >
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
                {couponMessage && (
                  <p className="text-[11px] text-emerald-600 flex items-center gap-1 font-medium">
                    <Check className="w-3.5 h-3.5" /> {couponMessage}
                  </p>
                )}
                {couponError && (
                  <p className="text-[11px] text-red-600 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" /> {couponError}
                  </p>
                )}
              </form>

              {/* Price Breakdown */}
              <div className="space-y-3 text-xs border-t border-[#E8E8E4] pt-4">
                <div className="flex justify-between text-gray-600">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-gray-900">₹{subtotalRupees.toLocaleString('en-IN')}</span>
                </div>

                {discountRupees > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Privilege Discount ({cart.appliedCoupon?.code})</span>
                    <span>-₹{discountRupees.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-600">
                  <span>Estimated Express Delivery</span>
                  <span>{shippingRupees === 0 ? <strong className="text-emerald-600 font-bold">FREE</strong> : `₹${shippingRupees}`}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Standard Fashion GST (12% Included)</span>
                  <span>₹{(cart.taxAmount / 100).toLocaleString('en-IN')}</span>
                </div>

                <div className="border-t border-[#E8E8E4] pt-3 flex justify-between font-serif text-lg font-bold text-[#1A1A2E]">
                  <span>Grand Total</span>
                  <span>₹{totalRupees.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Complimentary Handwritten Gift Note */}
              <div className="p-4 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-800">
                  <input
                    type="checkbox"
                    checked={includeGiftNote}
                    onChange={(e) => setIncludeGiftNote(e.target.checked)}
                    className="rounded text-[#1A1A2E] focus:ring-0"
                  />
                  <span>Add Handwritten Gift Note (Complimentary)</span>
                </label>
                {includeGiftNote && (
                  <textarea
                    rows={2}
                    value={giftNoteMessage}
                    onChange={(e) => setGiftNoteMessage(e.target.value)}
                    placeholder="Write your personalized message here. Our atelier will write it with ink on artisan parchment..."
                    className="w-full p-2.5 bg-white border border-[#E8E8E4] rounded-lg text-xs text-gray-700 focus:outline-none focus:border-[#1A1A2E]"
                  />
                )}
              </div>

              {/* Personal Stylist Sizing Support */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs flex items-center justify-between">
                <div>
                  <span className="font-bold text-emerald-950 block">Unsure about size?</span>
                  <span className="text-[11px] text-emerald-700">Get 1-on-1 sizing guidance from our master tailor</span>
                </div>
                <a
                  href="https://wa.me/919876543210?text=Hello%20NEXUS%20Stylist,%20I'm%20about%20to%20checkout%20and%20want%20to%20verify%20my%20size."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-[11px] transition shadow-xs"
                >
                  WhatsApp
                </a>
              </div>

              <Link
                href="/checkout"
                className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-xs uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2"
              >
                <span>Proceed to Secure Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#E8C547]" />
              </Link>
            </div>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
