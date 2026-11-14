'use client';

import React, { useState } from 'react';
import { User, MapPin, Package, Heart, LogOut, Plus, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AccountProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState({
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '+91 98765 43210',
    memberSince: 'November 2026',
  });

  const [addresses, setAddresses] = useState([
    {
      id: 'addr_1',
      label: 'Home',
      fullName: 'Priya Sharma',
      phone: '9876543210',
      addressLine1: '#42, 4th Cross, 100ft Road, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560038',
      isDefault: true,
    },
  ]);

  const [newAddressModal, setNewAddressModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Work',
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    pinCode: '',
  });

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('currentUser');
      }
      router.push('/auth/login');
    } catch {
      router.push('/auth/login');
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setAddresses((prev) => [
      ...prev,
      {
        ...newAddr,
        id: `addr_${Date.now()}`,
        isDefault: false,
      },
    ]);
    setNewAddressModal(false);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Header */}
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-red-600 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Navigation Sidebar */}
          <aside className="lg:col-span-3 bg-white p-5 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-2">
            <div className="p-3 bg-[#FAFAF8] rounded-xl mb-4">
              <h3 className="font-serif text-base font-bold text-[#1A1A2E]">{user.name}</h3>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>

            <nav className="space-y-1 text-xs font-semibold">
              <a href="/account" className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#1A1A2E] text-white">
                <User className="w-4 h-4 text-[#E8C547]" />
                <span>Profile & Addresses</span>
              </a>
              <a href="/account/orders" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                <Package className="w-4 h-4" />
                <span>Orders & Tracking</span>
              </a>
              <a href="/account/wishlist" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                <Heart className="w-4 h-4" />
                <span>Private Wishlist</span>
              </a>
            </nav>
          </aside>

          {/* Main Account Details Pane */}
          <div className="lg:col-span-9 space-y-8">
            
            {/* Profile Information */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <h2 className="font-serif text-lg font-bold text-[#1A1A2E] pb-3 border-b border-[#E8E8E4]">
                Account Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block mb-1">Full Name</span>
                  <span className="font-semibold text-gray-800">{user.name}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Email Address</span>
                  <span className="font-semibold text-gray-800">{user.email}</span>
                </div>
                <div>
                  <span className="text-gray-400 block mb-1">Mobile Contact</span>
                  <span className="font-semibold text-gray-800">{user.phone}</span>
                </div>
              </div>
            </div>

            {/* Address Book */}
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
                <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Saved Addresses</h2>
                <button
                  onClick={() => setNewAddressModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1A1A2E] text-white rounded-lg text-xs font-semibold hover:bg-black transition"
                >
                  <Plus className="w-3.5 h-3.5 text-[#E8C547]" />
                  <span>Add Address</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div key={addr.id} className="p-4 rounded-xl border border-[#E8E8E4] bg-[#FAFAF8] space-y-2 relative">
                    {addr.isDefault && (
                      <span className="absolute top-4 right-4 px-2 py-0.5 rounded text-[10px] font-bold bg-[#E8C547]/20 text-[#1A1A2E]">
                        DEFAULT
                      </span>
                    )}
                    <span className="text-xs font-bold text-[#1A1A2E] block">{addr.fullName} ({addr.label})</span>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {addr.addressLine1}, {addr.city}, {addr.state} — {addr.pinCode}
                    </p>
                    <span className="text-xs text-gray-500 block">Phone: {addr.phone}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Modal for adding address */}
      {newAddressModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95">
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Add New Delivery Address</h3>
            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <input
                type="text"
                placeholder="Full Name"
                required
                value={newAddr.fullName}
                onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl"
              />
              <input
                type="tel"
                placeholder="Mobile Number"
                required
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl"
              />
              <input
                type="text"
                placeholder="Street Address Line 1"
                required
                value={newAddr.addressLine1}
                onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="City"
                  required
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
                <input
                  type="text"
                  placeholder="State"
                  required
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl"
                />
                <input
                  type="text"
                  placeholder="PIN Code"
                  maxLength={6}
                  required
                  value={newAddr.pinCode}
                  onChange={(e) => setNewAddr({ ...newAddr, pinCode: e.target.value })}
                  className="w-full px-3 py-2 border rounded-xl font-mono"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#1A1A2E] text-white rounded-xl font-bold hover:bg-black"
                >
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={() => setNewAddressModal(false)}
                  className="px-4 py-2.5 border rounded-xl text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
