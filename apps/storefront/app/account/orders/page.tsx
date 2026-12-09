'use client';

import React, { useState, useEffect } from 'react';
import { Package, Truck, ArrowLeft, ArrowRight, Printer, AlertTriangle, Loader2, ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

interface OrderItem {
  title: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  attributeCombination?: Record<string, string>;
}

interface UserOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  grandTotal: number;
  items: OrderItem[];
  trackingNumber?: string;
  carrier?: string;
}

export default function CustomerOrdersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<UserOrder[]>([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch('/api/me/orders', { headers, credentials: 'include' });
        if (res.status === 401) {
          router.push('/auth/login?redirect=/account/orders');
          return;
        }

        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setOrders(data.data);
        } else {
          setOrders([]);
        }
      } catch (err) {
        console.error('Failed to fetch orders:', err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Your Order History</h1>
            <p className="text-xs text-gray-500 mt-1">Review live delivery status, printable tax invoices, and return requests</p>
          </div>
          <a href="/account" className="text-xs font-semibold text-gray-600 hover:text-black flex items-center gap-1.5 px-3 py-2 border rounded-xl bg-white">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Account Profile</span>
          </a>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-xs text-gray-500 space-y-3">
            <Loader2 className="w-6 h-6 animate-spin text-[#1A1A2E]" />
            <span>Loading your order records...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-[#E8E8E4] text-center space-y-4">
            <div className="w-16 h-16 bg-[#FAFAF8] rounded-full flex items-center justify-center mx-auto text-gray-400">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">No Orders Placed Yet</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              Your account currently has zero past orders. Once you place an order, its real-time tracking, invoices, and status will appear here.
            </p>
            <div className="pt-2">
              <a
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1A1A2E] text-white rounded-xl text-xs font-bold hover:bg-black transition"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => {
              const orderTotal = ord.grandTotal > 50000 ? Math.round(ord.grandTotal / 100) : ord.grandTotal;
              const formattedDate = ord.createdAt
                ? new Date(ord.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'Recent';

              return (
                <div key={ord._id || ord.orderNumber} className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
                  <div className="flex flex-wrap justify-between items-center pb-4 border-b border-[#E8E8E4] gap-2">
                    <div>
                      <span className="text-[11px] text-gray-400 block">ORDER ID</span>
                      <span className="text-sm font-mono font-bold text-[#1A1A2E]">{ord.orderNumber}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-gray-400 block">ORDER DATE</span>
                      <span className="text-xs font-semibold">{formattedDate}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-gray-400 block">TOTAL PAID</span>
                      <span className="text-xs font-bold text-[#1A1A2E]">₹{orderTotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-gray-400 block mb-0.5">STATUS</span>
                      <span className="px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                        {ord.status}
                      </span>
                    </div>
                  </div>

                  {ord.items && ord.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center">
                      <img
                        src={item.image || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800'}
                        alt={item.title}
                        className="w-16 h-20 object-cover rounded-xl bg-gray-50"
                      />
                      <div className="flex-1">
                        <h3 className="font-serif text-sm font-bold text-[#1A1A2E]">{item.title}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Qty: {item.quantity} &bull; ₹{((item.unitPrice > 50000 ? Math.round(item.unitPrice / 100) : item.unitPrice)).toLocaleString('en-IN')} each
                        </p>
                        {ord.trackingNumber && (
                          <span className="text-xs text-[#2D7A5F] flex items-center gap-1 mt-1 font-mono">
                            <Truck className="w-3.5 h-3.5" />
                            <span>Tracking: {ord.trackingNumber} ({ord.carrier || 'Shiprocket'})</span>
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <a
                          href={`/account/orders/${ord.orderNumber}`}
                          className="px-4 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition text-center"
                        >
                          Track Shipment
                        </a>
                        <button
                          onClick={() => window.print()}
                          className="px-4 py-2 border border-[#E8E8E4] rounded-xl text-xs font-medium text-gray-700 hover:bg-gray-100 transition flex items-center justify-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Tax Invoice</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
