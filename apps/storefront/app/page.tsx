'use client';

import React, { useState } from 'react';
import { ShoppingBag, Heart, Search, Check, ShieldCheck, ArrowRight, X, Truck, Camera, Sparkles, Video, Crown, Scale, Gift, Bell } from 'lucide-react';
import VisualSearchModal from '../components/search/VisualSearchModal';

interface ProductItem {
  id: string;
  title: string;
  category: string;
  price: number; // in Rupees
  compareAtPrice: number;
  image: string;
  badge?: string;
  sizes: string[];
  stock: number;
}

const MOCK_PRODUCTS: ProductItem[] = [
  {
    id: 'prod_1',
    title: 'Double-Breasted Wool-Cashmere Blazer',
    category: "Men's Tailoring",
    price: 8499,
    compareAtPrice: 11999,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
    badge: 'New Season',
    sizes: ['38', '40', '42', '44'],
    stock: 4,
  },
  {
    id: 'prod_2',
    title: 'Ribbed Merino Wool Oversized Turtleneck',
    category: "Women's Knitwear",
    price: 4999,
    compareAtPrice: 6999,
    image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
    badge: 'Bestseller',
    sizes: ['XS', 'S', 'M', 'L'],
    stock: 8,
  },
  {
    id: 'prod_3',
    title: 'Handcrafted Full-Grain Leather Briefcase',
    category: 'Accessories',
    price: 9299,
    compareAtPrice: 12500,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=800',
    badge: 'Artisan Made',
    sizes: ['One Size'],
    stock: 2,
  },
  {
    id: 'prod_4',
    title: 'Tailored Pleated Trousers in Charcoal',
    category: "Men's Tailoring",
    price: 3799,
    compareAtPrice: 4999,
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800',
    sizes: ['30', '32', '34', '36'],
    stock: 12,
  },
];

export default function StorefrontHomePage() {
  const [cartOpen, setCartOpen] = useState(false);
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [activeCurrency, setActiveCurrency] = useState<'INR' | 'USD' | 'EUR' | 'GBP' | 'AED'>('INR');
  const [currencyRates] = useState<Record<string, { symbol: string; rate: number }>>({
    INR: { symbol: '₹', rate: 1.0 },
    USD: { symbol: '$', rate: 0.012 },
    EUR: { symbol: '€', rate: 0.011 },
    GBP: { symbol: '£', rate: 0.0095 },
    AED: { symbol: 'AED ', rate: 0.044 },
  });
  const [cartItems, setCartItems] = useState<Array<{ product: ProductItem; size: string; quantity: number }>>([
    { product: MOCK_PRODUCTS[0], size: '40', quantity: 1 },
  ]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [appliedCoupon, setAppliedCoupon] = useState<string>('SAVE10');
  const [couponDiscount, setCouponDiscount] = useState<number>(850);
  const [pinCode, setPinCode] = useState('560001');
  const [pinStatus, setPinStatus] = useState<string | null>(
    'PIN 560001 serviceable. Free Delivery eligible. COD available (Limit ₹5,000).'
  );

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const grandTotal = Math.max(0, subtotal + shippingFee - couponDiscount);

  const handleAddToCart = (product: ProductItem, size: string) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id && i.size === size);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx].quantity += 1;
        return copy;
      }
      return [...prev, { product, size, quantity: 1 }];
    });
    setCartOpen(true);
  };

  const handleQuantity = (index: number, delta: number) => {
    setCartItems((prev) => {
      const copy = [...prev];
      const newQty = copy[index].quantity + delta;
      if (newQty <= 0) {
        return copy.filter((_, i) => i !== index);
      }
      copy[index].quantity = newQty;
      return copy;
    });
  };

  const filteredProducts =
    selectedCategory === 'All'
      ? MOCK_PRODUCTS
      : MOCK_PRODUCTS.filter((p) => p.category.includes(selectedCategory));

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      {/* Top Announcement Bar */}
      <div className="bg-[#1A1A2E] text-white py-2 px-4 text-center text-xs tracking-wider flex items-center justify-center gap-2 border-b border-[#2A2A42]">
        <Truck className="w-3.5 h-3.5 text-[#E8C547]" />
        <span>COMPLIMENTARY SHIPPING ACROSS INDIA ON ORDERS OVER ₹999</span>
        <span className="text-gray-400">|</span>
        <span className="text-[#E8C547] font-semibold">USE CODE: SAVE10</span>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-8">
            <a href="/" className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8C547]"></span>
            </a>

            <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold uppercase tracking-wider text-[#1A1A1A]">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`transition hover:text-[#E8C547] ${selectedCategory === 'All' ? 'text-[#E8C547] underline underline-offset-8' : ''}`}
              >
                Collections
              </button>
              <a href="/outfit-builder" className="flex items-center gap-1 text-[#1A1A1A] hover:text-[#E8C547] transition">
                <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" /> Outfit Builder
              </a>
              <a href="/live" className="flex items-center gap-1 text-[#1A1A1A] hover:text-[#E8C547] transition">
                <Video className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Live Shows
              </a>
              <a href="/compare" className="flex items-center gap-1 text-[#1A1A1A] hover:text-[#E8C547] transition">
                <Scale className="w-3.5 h-3.5 text-blue-600" /> Compare
              </a>
              <a href="/account/rewards" className="flex items-center gap-1 text-[#1A1A1A] hover:text-[#E8C547] transition">
                <Crown className="w-3.5 h-3.5 text-[#E8C547]" /> Privé Club
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {/* Currency Selector */}
            <select
              value={activeCurrency}
              onChange={(e) => setActiveCurrency(e.target.value as any)}
              className="px-2 py-1 bg-[#FAFAF8] border border-[#E8E8E4] rounded-lg text-xs font-semibold text-[#1A1A2E] focus:outline-none"
            >
              <option value="INR">₹ INR</option>
              <option value="USD">$ USD</option>
              <option value="EUR">€ EUR</option>
              <option value="GBP">£ GBP</option>
              <option value="AED">AED</option>
            </select>

            {/* Visual Search Button */}
            <button
              onClick={() => setVisualSearchOpen(true)}
              className="p-2 border border-[#E8E8E4] rounded-full hover:bg-gray-100 transition text-[#1A1A2E]"
              title="Visual Product Search by Image"
              aria-label="Visual Search"
            >
              <Camera className="w-4 h-4" />
            </button>

            <div className="relative hidden sm:block">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search blazers, knitwear..."
                className="pl-9 pr-4 py-1.5 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-full focus:outline-none focus:border-[#1A1A2E] w-48 transition"
              />
            </div>

            {/* Notification Bell */}
            <a
              href="/account/notifications"
              className="relative p-2 border border-[#E8E8E4] rounded-full hover:bg-gray-100 transition text-[#1A1A2E]"
              title="Notification Center"
              aria-label="Notification Center"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#E8C547] text-[#1A1A2E] text-[9px] font-bold flex items-center justify-center">
                2
              </span>
            </a>

            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2.5 bg-[#1A1A2E] text-white rounded-full hover:bg-black transition shadow-sm"
              aria-label="View Cart"
            >
              <ShoppingBag className="w-4 h-4 text-[#E8C547]" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E8C547] text-[#1A1A2E] text-[10px] font-bold flex items-center justify-center">
                  {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Editorial Section */}
      <section className="relative bg-[#1A1A2E] text-white py-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
          <div className="md:col-span-7 space-y-6">
            <span className="inline-block px-3 py-1 bg-[#E8C547]/20 text-[#E8C547] text-xs font-bold uppercase tracking-widest rounded-md">
              Winter & Autumn Collection 2026
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl font-bold leading-tight">
              Understated Luxury, <br />
              Tailored for Modern Life.
            </h1>
            <p className="text-gray-300 max-w-xl text-sm sm:text-base leading-relaxed">
              Crafted from pure Italian wool and hand-spun cashmere. Each garment is meticulously engineered with structured chest canvas and natural horn fastenings.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#catalog"
                className="px-8 py-3.5 bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E] font-bold rounded-xl text-sm transition shadow-lg inline-flex items-center gap-2"
              >
                <span>Shop the Lookbook</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/admin"
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl text-sm transition border border-white/20"
              >
                Admin Management Console
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Product Catalog Grid */}
      <main id="catalog" className="max-w-7xl mx-auto px-6 py-16 flex-1 w-full space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[#E8E8E4] pb-6">
          <div>
            <h2 className="font-serif text-3xl font-bold text-[#1A1A2E]">Curated Ready-to-Wear</h2>
            <p className="text-sm text-[#6B6B6B] mt-1">Available for express dispatch with verified GST invoice</p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-white border border-[#E8E8E4] rounded-lg text-xs font-semibold text-[#1A1A1A]">
              Showing {filteredProducts.length} Pieces
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
            >
              <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                {p.badge && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#1A1A2E] text-[#E8C547] text-[10px] font-bold uppercase tracking-wider rounded">
                    {p.badge}
                  </span>
                )}
                {p.stock <= 4 && (
                  <span className="absolute bottom-3 left-3 px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold rounded">
                    Only {p.stock} left in stock
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6B6B]">
                    {p.category}
                  </span>
                  <h3 className="font-serif text-base font-bold text-[#1A1A2E] mt-1 line-clamp-1">{p.title}</h3>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-[#1A1A2E]">₹{p.price.toLocaleString('en-IN')}</span>
                    <span className="text-xs line-through text-gray-400">
                      ₹{p.compareAtPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F4F4F0] flex gap-2">
                  <button
                    onClick={() => handleAddToCart(p, p.sizes[0])}
                    className="flex-1 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow-sm"
                  >
                    Add to Bag ({p.sizes[0]})
                  </button>
                  <button className="p-2.5 border border-[#E8E8E4] rounded-xl text-gray-400 hover:text-red-500 transition">
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Slide-out Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-5 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Your Shopping Bag</h3>
                <p className="text-xs text-[#6B6B6B]">{cartItems.length} curated item(s)</p>
              </div>
              <button onClick={() => setCartOpen(false)} className="p-2 text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartItems.map((item, idx) => (
                <div key={idx} className="flex gap-4 p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4]">
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    className="w-16 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-bold text-[#1A1A2E] line-clamp-1">{item.product.title}</h4>
                        <button
                          onClick={() => handleQuantity(idx, -item.quantity)}
                          className="text-gray-400 hover:text-red-500 text-xs ml-2"
                        >
                          ✕
                        </button>
                      </div>
                      <span className="text-[11px] text-gray-500 block">Size: {item.size}</span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                      <div className="flex items-center border border-[#E8E8E4] bg-white rounded-lg">
                        <button
                          onClick={() => handleQuantity(idx, -1)}
                          className="px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="px-2 py-0.5 text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantity(idx, 1)}
                          className="px-2 py-0.5 text-xs text-gray-600 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-bold text-[#1A1A2E]">
                        ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Coupon Bar */}
              <div className="p-3 bg-white rounded-xl border border-[#E8E8E4]">
                <div className="flex justify-between items-center text-xs font-semibold text-[#1A1A1A] mb-2">
                  <span>DISCOUNT CODE</span>
                  <span className="text-[11px] text-[#2D7A5F]">SAVE10 Applied</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={appliedCoupon}
                    readOnly
                    className="flex-1 px-3 py-1.5 text-xs border border-[#E8E8E4] rounded-lg bg-[#FAFAF8] font-mono"
                  />
                  <span className="px-3 py-1.5 bg-[#E8C547] text-[#1A1A2E] text-xs font-bold rounded-lg flex items-center">
                    -₹850
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-[#E8E8E4] bg-[#FAFAF8] space-y-3">
              <div className="space-y-1.5 text-xs text-[#6B6B6B]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#2D7A5F]">
                  <span>Promotional Discount (SAVE10)</span>
                  <span>- ₹{couponDiscount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Shipping</span>
                  <span className="font-bold text-[#2D7A5F]">{shippingFee === 0 ? 'FREE' : '₹99'}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#1A1A2E] pt-2 border-t border-[#E8E8E4]">
                  <span>Grand Total (GST Included)</span>
                  <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={() => alert(`Redirecting to secure Razorpay payment modal for ₹${grandTotal}...`)}
                className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2"
              >
                <span>Complete Checkout with Razorpay</span>
                <ArrowRight className="w-4 h-4 text-[#E8C547]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#121224] text-white py-12 px-6 border-t border-[#2A2A42]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl font-bold tracking-widest text-white">NEXUS</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8C547]"></span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Production-Grade Enterprise E-Commerce Platform &bull; Made in India
            </p>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-400">
            <span>GST Registered</span>
            <span>PCI-DSS SAQ-A Compliant</span>
            <span>Razorpay Verified</span>
            <span>Shiprocket Automated</span>
          </div>
        </div>
      </footer>

      {/* Visual Search Modal */}
      <VisualSearchModal isOpen={visualSearchOpen} onClose={() => setVisualSearchOpen(false)} />
    </div>
  );
}
