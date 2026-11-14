'use client';

import React, { useState } from 'react';
import { ShoppingBag, ArrowRight, Trash2, Truck, ArrowLeft } from 'lucide-react';

export default function CartPage() {
  const [items, setItems] = useState([
    {
      id: 'item_1',
      productId: 'prod_1',
      title: 'Double-Breasted Wool-Cashmere Blazer',
      variant: 'Midnight Navy / Size 40 (M)',
      price: 8499,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    },
  ]);
  const [couponCode, setCouponCode] = useState('SAVE10');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>({
    code: 'SAVE10',
    discount: 850,
  });
  const [couponError, setCouponError] = useState('');

  const handleQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as any
    );
  };

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'SAVE10') {
      setAppliedCoupon({ code: 'SAVE10', discount: 850 });
      setCouponError('');
    } else if (code === 'FIRST100') {
      setAppliedCoupon({ code: 'FIRST100', discount: 100 });
      setCouponError('');
    } else {
      setCouponError('Invalid or expired coupon code.');
    }
  };

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const gst = Math.round(subtotal * 0.12);
  const grandTotal = Math.max(0, subtotal + shipping - discount);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <a href="/products" className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="font-serif text-3xl font-bold text-[#1A1A2E] mb-8">Shopping Bag</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E8E8E4] p-16 text-center max-w-md mx-auto space-y-4">
            <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto" />
            <h2 className="font-serif text-xl font-bold text-[#1A1A2E]">Your Bag is Empty</h2>
            <p className="text-xs text-gray-500">Explore our seasonal tailored collection and discover handcrafted pieces.</p>
            <a
              href="/products"
              className="inline-block px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition"
            >
              Discover Catalog
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Items List */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm divide-y divide-[#E8E8E4]">
              {items.map((item) => (
                <div key={item.id} className="py-6 first:pt-0 last:pb-0 flex gap-5">
                  <img src={item.image} alt={item.title} className="w-24 h-32 object-cover rounded-xl border border-gray-200" />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="font-serif text-base font-bold text-[#1A1A2E]">{item.title}</h3>
                        <button
                          onClick={() => handleQuantity(item.id, -item.quantity)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-xs text-gray-500 mt-1 block">{item.variant}</span>
                    </div>

                    <div className="flex justify-between items-center mt-4">
                      <div className="flex items-center border border-[#E8E8E4] bg-[#FAFAF8] rounded-lg">
                        <button
                          onClick={() => handleQuantity(item.id, -1)}
                          className="px-3 py-1 text-xs text-gray-600 hover:bg-gray-200"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantity(item.id, 1)}
                          className="px-3 py-1 text-xs text-gray-600 hover:bg-gray-200"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-base font-bold text-[#1A1A2E]">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Column */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-sm space-y-5">
              <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Order Summary</h2>

              {/* Promo Code Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-600 uppercase tracking-wider">Promotional Code</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon (e.g. SAVE10)"
                    className="flex-1 px-3 py-2 text-xs border border-[#E8E8E4] rounded-xl uppercase font-mono bg-[#FAFAF8] focus:outline-none focus:border-[#1A1A2E]"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E] text-xs font-bold rounded-xl transition"
                  >
                    Apply
                  </button>
                </div>
                {appliedCoupon && (
                  <p className="text-xs text-[#2D7A5F]">✓ Coupon {appliedCoupon.code} applied (-₹{appliedCoupon.discount})</p>
                )}
                {couponError && <p className="text-xs text-red-500">{couponError}</p>}
              </div>

              {/* Price Calculations */}
              <div className="border-t border-[#E8E8E4] pt-4 space-y-2.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-[#2D7A5F] font-semibold">
                    <span>Coupon Discount</span>
                    <span>- ₹{appliedCoupon.discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Standard Shipping</span>
                  <span className="font-bold text-[#2D7A5F]">{shipping === 0 ? 'FREE' : '₹99'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Applicable GST (12% Included)</span>
                  <span>₹{gst.toLocaleString('en-IN')}</span>
                </div>
                <div className="border-t border-[#E8E8E4] pt-3 flex justify-between text-base font-bold text-[#1A1A2E]">
                  <span>Grand Total</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <a
                href="/checkout"
                className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 text-[#E8C547]" />
              </a>

              <p className="text-[11px] text-center text-gray-400">
                100% Protected Payment with 256-Bit SSL Encryption via Razorpay
              </p>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
