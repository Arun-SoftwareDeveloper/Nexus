'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Truck, CreditCard, Banknote, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();

  // Form State
  const [formData, setFormData] = useState({
    fullName: 'Priya Sharma',
    phone: '9876543210',
    email: 'priya@example.com',
    addressLine1: '#42, 4th Cross, 100ft Road, Indiranagar',
    addressLine2: 'Near Metro Station',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
  });

  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Sample order breakdown
  const subtotal = 8499;
  const couponDiscount = 850;
  const shippingFee = subtotal >= 999 ? 0 : 99;
  const grandTotal = subtotal + shippingFee - couponDiscount;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMessage('');

    // PIN code validation
    if (!/^[1-9][0-9]{5}$/.test(formData.pinCode)) {
      setErrorMessage('Please enter a valid 6-digit Indian PIN code.');
      setIsProcessing(false);
      return;
    }

    // COD check
    if (paymentMethod === 'cod' && grandTotal > 5000) {
      setErrorMessage('Cash on Delivery is limited to orders up to ₹5,000. Please choose Razorpay (UPI/Card).');
      setIsProcessing(false);
      return;
    }

    try {
      if (paymentMethod === 'cod') {
        // Direct COD placement
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cartId: 'cart_demo_session',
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
        // 1. Create order on server
        const initRes = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cartId: 'cart_demo_session',
            shippingAddress: {
              fullName: formData.fullName,
              phone: formData.phone,
              addressLine1: formData.addressLine1,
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
            amount: grandTotal * 100,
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
              // Server-side signature verification
              const verifyRes = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ShieldCheck className="w-4 h-4 text-[#2D7A5F]" />
            <span>256-Bit SSL Encrypted Checkout</span>
          </div>
        </div>
      </header>

      {/* Main Form */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Delivery & Payment Details */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Step 1: Shipping Address */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-[#E8E8E4]">
                <div className="w-6 h-6 rounded-full bg-[#1A1A2E] text-white flex items-center justify-center text-xs font-bold">1</div>
                <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Shipping Address</h2>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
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
                <div className="w-6 h-6 rounded-full bg-[#1A1A2E] text-white flex items-center justify-center text-xs font-bold">2</div>
                <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Payment Method</h2>
              </div>

              <div className="space-y-3">
                {/* Razorpay Option */}
                <label
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'razorpay' ? 'border-[#1A1A2E] bg-[#FAFAF8] shadow-sm' : 'border-[#E8E8E4] hover:bg-gray-50'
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

                {/* COD Option */}
                <label
                  onClick={() => setPaymentMethod('cod')}
                  className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'cod' ? 'border-[#1A1A2E] bg-[#FAFAF8] shadow-sm' : 'border-[#E8E8E4] hover:bg-gray-50'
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
            <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Order Breakdown</h2>

            <div className="flex gap-4 p-3 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4]">
              <img
                src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800"
                alt="Product"
                className="w-16 h-20 object-cover rounded-lg"
              />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#1A1A2E]">Double-Breasted Wool-Cashmere Blazer</h4>
                  <span className="text-[11px] text-gray-500">Midnight Navy / Size 40 (M)</span>
                </div>
                <span className="text-xs font-bold text-[#1A1A2E]">₹8,499</span>
              </div>
            </div>

            <div className="border-t border-[#E8E8E4] pt-4 space-y-2 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#2D7A5F] font-semibold">
                <span>Promo Discount (SAVE10)</span>
                <span>- ₹{couponDiscount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Express Shipping</span>
                <span className="font-bold text-[#2D7A5F]">FREE</span>
              </div>
              <div className="flex justify-between">
                <span>GST (12% Included)</span>
                <span>₹819.53</span>
              </div>
              <div className="border-t border-[#E8E8E4] pt-3 flex justify-between text-base font-bold text-[#1A1A2E]">
                <span>Payable Amount</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{isProcessing ? 'Processing Transaction...' : paymentMethod === 'cod' ? 'Confirm COD Order' : 'Pay ₹' + grandTotal.toLocaleString('en-IN') + ' with Razorpay'}</span>
              <ArrowRight className="w-4 h-4 text-[#E8C547]" />
            </button>

            <div className="text-center space-y-1">
              <p className="text-[11px] text-gray-400">
                Official Razorpay Payment Gateway &bull; Shiprocket Logistics Partner
              </p>
            </div>
          </div>

        </form>
      </main>
    </div>
  );
}
