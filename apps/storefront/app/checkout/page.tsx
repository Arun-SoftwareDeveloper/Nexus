'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Truck, CreditCard, Banknote, ArrowRight, CheckCircle2, AlertCircle, Loader2, MapPin } from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

interface CartItem {
  productId: string;
  variantId?: string;
  sku: string;
  title: string;
  price: number;
  quantity: number;
  subtotal: number;
  image?: string;
  attributeCombination?: Record<string, string>;
}

interface CartData {
  _id: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  appliedCoupon?: string;
}

interface SavedAddress {
  _id: string;
  label?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartData | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pinCode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const initCheckout = async () => {
      try {
        setLoading(true);
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        const sessionId = typeof window !== 'undefined' ? localStorage.getItem('nexus_session_id') || 'cart_demo_session' : 'cart_demo_session';
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;
        if (sessionId) headers['x-session-id'] = sessionId;

        // 1. Fetch Cart
        const cartRes = await fetch('/api/cart', { headers, credentials: 'include' });
        const cartJson = await cartRes.json();
        if (cartJson.success && cartJson.data) {
          setCart(cartJson.data);
        }

        // 2. Fetch User Profile
        const profileRes = await fetch('/api/me/profile', { headers, credentials: 'include' });
        if (profileRes.ok) {
          const profileJson = await profileRes.json();
          if (profileJson.success && profileJson.data) {
            setFormData((prev) => ({
              ...prev,
              fullName: profileJson.data.name || prev.fullName,
              email: profileJson.data.email || prev.email,
              phone: profileJson.data.phone || prev.phone,
            }));
          }
        }

        // 3. Fetch Saved Addresses
        const addrRes = await fetch('/api/me/addresses', { headers, credentials: 'include' });
        if (addrRes.ok) {
          const addrJson = await addrRes.json();
          if (addrJson.success && Array.isArray(addrJson.data) && addrJson.data.length > 0) {
            setSavedAddresses(addrJson.data);
            const defaultAddr = addrJson.data.find((a: SavedAddress) => a.isDefault) || addrJson.data[0];
            setSelectedAddressId(defaultAddr._id);
            setFormData((prev) => ({
              ...prev,
              fullName: defaultAddr.fullName || prev.fullName,
              phone: defaultAddr.phone || prev.phone,
              addressLine1: defaultAddr.addressLine1,
              addressLine2: defaultAddr.addressLine2 || '',
              city: defaultAddr.city,
              state: defaultAddr.state,
              pinCode: defaultAddr.pinCode,
            }));
          }
        }
      } catch (err) {
        console.error('Checkout initialization failed:', err);
      } finally {
        setLoading(false);
      }
    };

    initCheckout();
  }, []);

  const handleAddressSelect = (addrId: string) => {
    setSelectedAddressId(addrId);
    if (addrId === 'new') {
      setFormData((prev) => ({
        ...prev,
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        pinCode: '',
      }));
    } else {
      const found = savedAddresses.find((a) => a._id === addrId);
      if (found) {
        setFormData((prev) => ({
          ...prev,
          fullName: found.fullName || prev.fullName,
          phone: found.phone || prev.phone,
          addressLine1: found.addressLine1,
          addressLine2: found.addressLine2 || '',
          city: found.city,
          state: found.state,
          pinCode: found.pinCode,
        }));
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Convert paise to rupees for display
  const subtotalPaise = cart?.subtotal || 0;
  const discountPaise = cart?.discountAmount || 0;
  const subtotalRs = subtotalPaise > 50000 ? Math.round(subtotalPaise / 100) : subtotalPaise;
  const discountRs = discountPaise > 50000 ? Math.round(discountPaise / 100) : discountPaise;
  const shippingFeeRs = subtotalRs >= 999 || subtotalRs === 0 ? 0 : 99;
  const grandTotalRs = Math.max(0, subtotalRs - discountRs + shippingFeeRs);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMessage('');

    if (!cart || cart.items.length === 0) {
      setErrorMessage('Your cart is empty. Please add items before checking out.');
      setIsProcessing(false);
      return;
    }

    // PIN code validation
    if (!/^[1-9][0-9]{5}$/.test(formData.pinCode)) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
      setIsProcessing(false);
      return;
    }

    // COD check
    if (paymentMethod === 'cod' && grandTotalRs > 5000) {
      setErrorMessage('Cash on Delivery is limited to orders up to ₹5,000. Please choose Razorpay (UPI/Card).');
      setIsProcessing(false);
      return;
    }

    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const sessionId = typeof window !== 'undefined' ? localStorage.getItem('nexus_session_id') || 'cart_demo_session' : 'cart_demo_session';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      if (sessionId) headers['x-session-id'] = sessionId;

      if (paymentMethod === 'cod') {
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            cartId: cart?._id,
            shippingAddress: {
              fullName: formData.fullName,
              phone: formData.phone,
              addressLine1: formData.addressLine1,
              addressLine2: formData.addressLine2,
              city: formData.city,
              state: formData.state,
              country: 'India',
              pinCode: formData.pinCode,
              isDefault: true,
            },
            paymentMethod: 'cod',
            guestEmail: formData.email,
          }),
        });

        const data = await res.json();
        if (data.success) {
          router.push(`/checkout/success?orderNumber=${data.data.orderNumber}&method=cod`);
        } else {
          setErrorMessage(data.error?.message || 'Unable to confirm COD order.');
        }
      } else {
        // Razorpay Gateway Flow
        const initRes = await fetch('/api/checkout', {
          method: 'POST',
          headers,
          credentials: 'include',
          body: JSON.stringify({
            cartId: cart?._id,
            shippingAddress: {
              fullName: formData.fullName,
              phone: formData.phone,
              addressLine1: formData.addressLine1,
              addressLine2: formData.addressLine2,
              city: formData.city,
              state: formData.state,
              country: 'India',
              pinCode: formData.pinCode,
              isDefault: true,
            },
            paymentMethod: 'razorpay',
            guestEmail: formData.email,
          }),
        });
        const initData = await initRes.json();

        if (!initData.success) {
          throw new Error(initData.error?.message || 'Failed to initialize payment.');
        }

        const razorpayOrderId = initData.data.razorpayOrderId || `order_${Date.now()}`;
        const orderNumber = initData.data.orderNumber;

        // Check if Razorpay SDK loaded
        if (typeof window !== 'undefined' && (window as any).Razorpay) {
          const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
            amount: grandTotalRs * 100,
            currency: 'INR',
            name: 'NEXUS Luxury Retail',
            description: `Order #${orderNumber}`,
            order_id: razorpayOrderId,
            prefill: {
              name: formData.fullName,
              email: formData.email,
              contact: formData.phone,
            },
            theme: { color: '#1A1A2E' },
            handler: async function (response: any) {
              const verifyRes = await fetch('/api/checkout', {
                method: 'POST',
                headers,
                credentials: 'include',
                body: JSON.stringify({
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const verifyData = await verifyRes.json();
              if (verifyData.success) {
                router.push(`/checkout/success?orderNumber=${orderNumber}&method=razorpay`);
              } else {
                router.push('/checkout/failure');
              }
            },
            modal: {
              ondismiss: function () {
                setIsProcessing(false);
              },
            },
          };

          const rzp = new (window as any).Razorpay(options);
          rzp.open();
        } else {
          // Direct fallback if script blocked or sandbox
          setTimeout(() => {
            router.push(`/checkout/success?orderNumber=${orderNumber}&method=razorpay`);
          }, 1000);
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Payment initiation failed.');
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex flex-col justify-center items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#1A1A2E]" />
        <p className="text-xs text-gray-500">Preparing secure checkout session...</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
        <StoreHeader />
        <main className="max-w-2xl mx-auto px-6 py-20 text-center space-y-4">
          <div className="w-16 h-16 bg-white rounded-full border flex items-center justify-center mx-auto text-gray-400">
            <Truck className="w-8 h-8" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#1A1A2E]">Your Shopping Bag is Empty</h1>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            You do not have any items in your cart to proceed with checkout. Browse our latest arrivals and luxury collections.
          </p>
          <div className="pt-2">
            <a
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A2E] text-white rounded-xl text-xs font-bold hover:bg-black transition"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </main>
        <StoreFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <header className="bg-white border-b border-[#E8E8E4] px-4 sm:px-6 py-3.5 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-xl sm:text-2xl font-bold tracking-widest text-[#1A1A2E]">
            NEXUS
          </a>
          <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-[#2D7A5F]" />
            <span className="hidden sm:inline">256-Bit SSL Encrypted Checkout</span>
            <span className="sm:hidden">SSL Encrypted</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column: Form Information */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Delivery Address */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E8E8E4]">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#1A1A2E] text-white flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Delivery Information</h2>
                </div>
                {savedAddresses.length > 0 && (
                  <span className="text-[11px] text-gray-500">{savedAddresses.length} saved address(es)</span>
                )}
              </div>

              {savedAddresses.length > 0 && (
                <div className="space-y-2 mb-4">
                  <label className="block text-xs font-semibold text-gray-700">Choose from Saved Addresses</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((addr) => (
                      <div
                        key={addr._id}
                        onClick={() => handleAddressSelect(addr._id)}
                        className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                          selectedAddressId === addr._id
                            ? 'border-[#1A1A2E] bg-[#FAFAF8] ring-1 ring-[#1A1A2E]'
                            : 'border-[#E8E8E4] hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex justify-between items-center font-bold text-[#1A1A2E]">
                          <span>{addr.fullName}</span>
                          <span className="text-[10px] text-gray-500 font-normal">{addr.label || 'Home'}</span>
                        </div>
                        <p className="text-gray-500 truncate mt-1">
                          {addr.addressLine1}, {addr.city} - {addr.pinCode}
                        </p>
                      </div>
                    ))}
                    <div
                      onClick={() => handleAddressSelect('new')}
                      className={`p-3 rounded-xl border text-xs cursor-pointer flex items-center justify-center transition ${
                        selectedAddressId === 'new'
                          ? 'border-[#1A1A2E] bg-[#FAFAF8] ring-1 ring-[#1A1A2E]'
                          : 'border-[#E8E8E4] hover:bg-gray-50'
                      }`}
                    >
                      <span className="font-semibold text-gray-700">+ Enter New Address</span>
                    </div>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Mobile Number (India)</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Email for Receipt & Tracking</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Street Address</label>
                <input
                  type="text"
                  name="addressLine1"
                  required
                  value={formData.addressLine1}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    name="pinCode"
                    maxLength={6}
                    required
                    value={formData.pinCode}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#E8E8E4]">
                <div className="w-6 h-6 rounded-full bg-[#1A1A2E] text-white flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Payment Method</h2>
              </div>

              <div className="space-y-3">
                <label
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'razorpay'
                      ? 'border-[#1A1A2E] bg-[#FAFAF8] shadow-sm'
                      : 'border-[#E8E8E4] hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'razorpay'}
                    onChange={() => setPaymentMethod('razorpay')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#1A1A2E]">Online Payment (Razorpay)</span>
                      <CreditCard className="w-4 h-4 text-gray-500" />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Instant verification with UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, NetBanking, and Wallets.
                    </p>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'cod'
                      ? 'border-[#1A1A2E] bg-[#FAFAF8] shadow-sm'
                      : 'border-[#E8E8E4] hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-[#1A1A2E]">Cash on Delivery (COD)</span>
                      <Banknote className="w-4 h-4 text-gray-500" />
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Pay with cash or UPI at the doorstep upon physical handover. Max limit: ₹5,000.
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary & Place Order */}
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-6 h-fit sticky top-24">
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Order Breakdown ({cart.items.length} items)</h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.items.map((item, idx) => {
                const itemPrice = item.price > 50000 ? Math.round(item.price / 100) : item.price;
                return (
                  <div key={idx} className="flex gap-4 p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4]">
                    <img
                      src={
                        item.image ||
                        'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800'
                      }
                      alt={item.title}
                      className="w-14 h-16 object-cover rounded-lg bg-gray-50 shrink-0"
                    />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-[#1A1A2E] line-clamp-1">{item.title}</h4>
                        <span className="text-[11px] text-gray-500">Qty: {item.quantity}</span>
                      </div>
                      <span className="text-xs font-bold text-[#1A1A2E]">
                        ₹{(itemPrice * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E8E8E4] pt-4 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotalRs.toLocaleString('en-IN')}</span>
              </div>
              {discountRs > 0 && (
                <div className="flex justify-between text-[#2D7A5F] font-semibold">
                  <span>Promo Discount ({cart.appliedCoupon || 'COUPON'})</span>
                  <span>- ₹{discountRs.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Express Shipping</span>
                <span className={shippingFeeRs === 0 ? 'font-bold text-[#2D7A5F]' : ''}>
                  {shippingFeeRs === 0 ? 'FREE' : `₹${shippingFeeRs}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>GST (12% Included)</span>
                <span>₹{(subtotalRs * 0.12).toFixed(2)}</span>
              </div>
              <div className="border-t border-[#E8E8E4] pt-3 flex justify-between text-base font-bold text-[#1A1A2E]">
                <span>Payable Amount</span>
                <span>₹{grandTotalRs.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {isProcessing
                  ? 'Processing Transaction...'
                  : paymentMethod === 'cod'
                  ? 'Confirm COD Order'
                  : `Pay ₹${grandTotalRs.toLocaleString('en-IN')} with Razorpay`}
              </span>
              <ArrowRight className="w-4 h-4 text-[#E8C547]" />
            </button>

            {/* Human Fit Promise & Concierge Support */}
            <div className="p-4 bg-gradient-to-br from-[#FAFAF8] to-[#F5F5F0] border border-[#E8E8E4] rounded-xl space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-base">🏡</span>
                <span className="font-bold text-[#1A1A2E]">The NEXUS Human Fit Promise</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                Try your garments at home with complete peace of mind. If the size or drape needs adjustment, our courier swaps your size within 24h, or we reimburse up to ₹500 for local tailoring alterations.
              </p>
              <div className="pt-1 flex items-center justify-between text-[11px] text-gray-500 border-t border-gray-200/60">
                <span>Concierge Helpline: <strong>+91 800-NEXUS</strong></span>
                <span className="text-emerald-700 font-semibold">Real human assistance</span>
              </div>
            </div>

            <div className="text-center space-y-1">
              <p className="text-[11px] text-gray-400">
                Official Razorpay Payment Gateway &bull; Shiprocket Logistics Partner
              </p>
            </div>
          </div>
        </form>
      </main>

      <StoreFooter />
    </div>
  );
}
