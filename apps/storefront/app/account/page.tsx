'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  MapPin,
  Package,
  Heart,
  LogOut,
  Plus,
  CheckCircle2,
  Trash2,
  Edit2,
  Loader2,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Crown,
  Bell,
  HelpCircle,
  ChevronRight,
  X,
  Phone,
  Mail,
  Home,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import { AccountHubSkeleton } from '@/components/ui/skeletons/ProductSkeletons';
import { ConfirmationModal } from '@/components/ui/ConfirmationModal';

interface UserProfile {
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  role?: string;
  createdAt?: string;
}

interface AddressItem {
  _id: string;
  label?: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  country?: string;
  isDefault?: boolean;
}

export default function AccountProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [newAddressModal, setNewAddressModal] = useState(false);
  const [editProfileModal, setEditProfileModal] = useState(false);
  const [submittingAddr, setSubmittingAddr] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deletingAddr, setDeletingAddr] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Profile Edit State
  const [editProfileData, setEditProfileData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });

  // New Address State
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pinCode: '',
    country: 'India',
    isDefault: false,
  });

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('accessToken') || localStorage.getItem('nexus_token')
          : null;

      if (!token) {
        router.push('/login?redirect=/account');
        return;
      }

      const headers: Record<string, string> = { Authorization: `Bearer ${token}` };

      // 1. Fetch Profile
      const profileRes = await fetch('/api/me/profile', { headers, credentials: 'include' });
      if (profileRes.status === 401) {
        router.push('/login?redirect=/account');
        return;
      }
      const profileData = await profileRes.json();
      if (profileData.success && profileData.data) {
        setUser(profileData.data);
        setEditProfileData({
          firstName: profileData.data.firstName || profileData.data.name?.split(' ')[0] || '',
          lastName: profileData.data.lastName || profileData.data.name?.split(' ').slice(1).join(' ') || '',
          phone: profileData.data.phone || '',
        });
      }

      // 2. Fetch Addresses
      const addrRes = await fetch('/api/me/addresses', { headers, credentials: 'include' });
      const addrData = await addrRes.json();
      if (addrData.success && Array.isArray(addrData.data)) {
        setAddresses(addrData.data);
      } else {
        setAddresses([]);
      }
    } catch (err: any) {
      console.error('Failed to load user account:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('nexus_token');
      localStorage.removeItem('nexus_user');
      window.dispatchEvent(new CustomEvent('auth-change'));
      window.dispatchEvent(new CustomEvent('cart-change'));
    }
    router.push('/login');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setFeedback(null);
    try {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('nexus_token');
      const res = await fetch('/api/me/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(editProfileData),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.data);
        setEditProfileModal(false);
        setFeedback({ message: 'Profile details updated successfully.', type: 'success' });
        window.dispatchEvent(new CustomEvent('auth-change'));
      } else {
        setFeedback({ message: data.error?.message || 'Failed to update profile.', type: 'error' });
      }
    } catch (err: any) {
      setFeedback({ message: err.message || 'Error updating profile.', type: 'error' });
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingAddr(true);
    setFeedback(null);
    try {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('nexus_token');
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };

      const res = await fetch('/api/me/addresses', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(newAddr),
      });
      const data = await res.json();
      if (data.success) {
        setAddresses(data.data || []);
        setNewAddressModal(false);
        setNewAddr({
          label: 'Home',
          fullName: '',
          phone: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          pinCode: '',
          country: 'India',
          isDefault: false,
        });
        setFeedback({ message: 'Address added successfully.', type: 'success' });
      } else {
        setFeedback({ message: data.error?.message || 'Failed to save address.', type: 'error' });
      }
    } catch (err: any) {
      setFeedback({ message: err.message || 'Error saving address.', type: 'error' });
    } finally {
      setSubmittingAddr(false);
    }
  };

  const executeDeleteAddress = async () => {
    if (!deleteConfirmId) return;
    setDeletingAddr(true);
    try {
      const token = localStorage.getItem('accessToken') || localStorage.getItem('nexus_token');
      const headers: Record<string, string> = { Authorization: `Bearer ${token}` };

      const res = await fetch(`/api/me/addresses/${deleteConfirmId}`, {
        method: 'DELETE',
        headers,
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        setAddresses(data.data || []);
        setFeedback({ message: 'Address removed successfully.', type: 'success' });
        setDeleteConfirmId(null);
      } else {
        setFeedback({ message: data.error?.message || 'Failed to remove address.', type: 'error' });
      }
    } catch (err: any) {
      setFeedback({ message: err.message || 'Failed to delete address.', type: 'error' });
    } finally {
      setDeletingAddr(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] text-[#0F1111] flex flex-col justify-between">
        <StoreHeader />
        <main className="flex-1">
          <AccountHubSkeleton />
        </main>
        <StoreFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#0F1111] flex flex-col justify-between">
      <StoreHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`mb-6 p-4 rounded-xl text-xs flex items-center justify-between shadow-xs ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <span>{feedback.message}</span>
            <button onClick={() => setFeedback(null)} className="font-bold underline ml-4">
              Dismiss
            </button>
          </div>
        )}

        {/* Account Hub Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-gray-200 gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#131921]">
              Your Account
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Welcome back, <span className="font-semibold text-gray-900">{user?.name || user?.email}</span>. Manage your shopping preferences and orders.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-600 bg-white hover:bg-red-50 border border-red-200 rounded-xl transition w-fit"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Amazon-Style Dashboard Hub Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-8">
          
          {/* 1. Your Orders */}
          <Link
            href="/account/orders"
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Package className="w-6 h-6 text-[#E29227]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-[#E29227] transition">
                Your Orders
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Track shipments, return items, view invoices, or reorder favorites.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </Link>

          {/* 2. Login & Security */}
          <div
            onClick={() => setEditProfileModal(true)}
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <ShieldCheck className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-blue-600 transition">
                Login & Security
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Edit name, mobile number, password, and session settings.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </div>

          {/* 3. Your Addresses */}
          <a
            href="#saved-addresses"
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <MapPin className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-emerald-600 transition">
                Your Addresses
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Edit delivery addresses for 1-click orders and gifts ({addresses.length} saved).
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </a>

          {/* 4. Payment Options */}
          <div
            onClick={() => alert('Payment options and saved UPI methods are managed securely during checkout.')}
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <CreditCard className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-purple-600 transition">
                Payment Options
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Manage saved credit/debit cards, UPI handles, and billing preferences.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </div>

          {/* 5. Your Wishlist */}
          <Link
            href="/wishlist"
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Heart className="w-6 h-6 text-rose-500" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-rose-500 transition">
                Your Wishlist
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                View saved garments, price drop alerts, and personal gift lists.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </Link>

          {/* 6. Privé Rewards */}
          <Link
            href="/account/rewards"
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-yellow-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Crown className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-yellow-600 transition">
                Privé Rewards
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                View VIP member tier, complimentary tailoring, and reward points.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </Link>

          {/* 7. Communication Preferences */}
          <Link
            href="/account/notifications/preferences"
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <Bell className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-indigo-600 transition">
                Communication Preferences
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Configure WhatsApp, SMS order tracking, and promotional emails.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </Link>

          {/* 8. Help Center & Guided Tour */}
          <Link
            href="/help"
            className="p-5 bg-white rounded-2xl border border-gray-200 hover:border-[#F3A847] hover:shadow-md transition group flex gap-4 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition">
              <HelpCircle className="w-6 h-6 text-teal-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-sm font-bold text-gray-900 group-hover:text-teal-600 transition">
                Help & Guided Tour
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                FAQs, video tutorials, concierge support, and interactive tour.
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 mt-1" />
          </Link>
        </div>

        {/* Saved Addresses Section (Anchored) */}
        <section id="saved-addresses" className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs mt-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-gray-200 gap-3">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#131921]">
                Your Saved Addresses
              </h2>
              <p className="text-xs text-gray-500">
                Delivery addresses linked exclusively to your account for fast Indian checkout.
              </p>
            </div>
            <button
              onClick={() => setNewAddressModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] rounded-xl text-xs font-bold transition shadow-xs w-fit"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Address</span>
            </button>
          </div>

          {addresses.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200 mt-6">
              <MapPin className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-gray-600">No saved addresses found</p>
              <p className="text-[11px] text-gray-400 mt-1">Add your shipping details for seamless 1-click checkout.</p>
              <button
                onClick={() => setNewAddressModal(true)}
                className="mt-4 px-4 py-2 bg-[#131921] text-white rounded-lg text-xs font-semibold hover:bg-black transition"
              >
                Add Address Now
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
              {addresses.map((addr) => (
                <div
                  key={addr._id}
                  className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                    addr.isDefault
                      ? 'border-[#F3A847] bg-amber-50/20 shadow-xs'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                        <Home className="w-3.5 h-3.5 text-gray-400" />
                        {addr.label || 'Home'}
                      </span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 bg-[#F3A847]/20 text-[#131921] rounded text-[10px] font-bold">
                          Default Address
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-gray-800">{addr.fullName}</p>
                    <p className="text-xs text-gray-600 mt-1">{addr.addressLine1}</p>
                    {addr.addressLine2 && <p className="text-xs text-gray-600">{addr.addressLine2}</p>}
                    <p className="text-xs text-gray-600">
                      {addr.city}, {addr.state} - {addr.pinCode}
                    </p>
                    <p className="text-xs text-gray-600">{addr.country || 'India'}</p>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <Phone className="w-3 h-3 text-gray-400" />
                      <span>Phone: {addr.phone}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 mt-4 flex items-center justify-between">
                    <button
                      onClick={() => setDeleteConfirmId(addr._id)}
                      className="text-xs text-red-600 hover:text-red-800 flex items-center gap-1 font-semibold"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Edit Profile Modal */}
      {editProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 text-[#0F1111]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-serif text-lg font-bold text-gray-900">Edit Login & Security</h3>
              <button
                onClick={() => setEditProfileModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-black hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editProfileData.firstName}
                    onChange={(e) =>
                      setEditProfileData({ ...editProfileData, firstName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={editProfileData.lastName}
                    onChange={(e) =>
                      setEditProfileData({ ...editProfileData, lastName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={editProfileData.phone}
                  onChange={(e) => setEditProfileData({ ...editProfileData, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase mb-1">
                  Email Address (Primary Login)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full px-3 py-2 text-xs border border-gray-200 bg-gray-50 rounded-lg text-gray-500 cursor-not-allowed"
                />
                <span className="text-[10px] text-gray-400 mt-1 block">
                  Primary email is verified and cannot be changed directly.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditProfileModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="px-5 py-2 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  {updatingProfile && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Address Modal */}
      {newAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 text-[#0F1111] my-8">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <h3 className="font-serif text-lg font-bold text-gray-900">Add New Delivery Address</h3>
              <button
                onClick={() => setNewAddressModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-black hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAddress} className="space-y-3.5 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Address Label
                  </label>
                  <select
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  >
                    <option value="Home">Home</option>
                    <option value="Work / Office">Work / Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newAddr.fullName}
                    onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                    placeholder="Recipient name"
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  10-Digit Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 9876543210"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Flat, House No., Building, Apartment *
                </label>
                <input
                  type="text"
                  required
                  value={newAddr.addressLine1}
                  onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                  Area, Street, Sector, Village
                </label>
                <input
                  type="text"
                  value={newAddr.addressLine2}
                  onChange={(e) => setNewAddr({ ...newAddr, addressLine2: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    PIN Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="560001"
                    value={newAddr.pinCode}
                    onChange={(e) => setNewAddr({ ...newAddr, pinCode: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    City / Town *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Bengaluru"
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    State *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Karnataka"
                    value={newAddr.state}
                    onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="defaultAddrCheck"
                  checked={newAddr.isDefault}
                  onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
                  className="rounded text-[#F3A847] focus:ring-0"
                />
                <label htmlFor="defaultAddrCheck" className="text-xs text-gray-700 font-medium cursor-pointer">
                  Make this my default delivery address
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setNewAddressModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAddr}
                  className="px-5 py-2 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] rounded-lg text-xs font-bold transition flex items-center gap-1.5"
                >
                  {submittingAddr && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Address</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Remove Address Confirmation Dialog */}
      <ConfirmationModal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        onConfirm={executeDeleteAddress}
        title="Remove Delivery Address"
        message="Are you sure you want to permanently remove this delivery address from your account? This action cannot be undone."
        confirmLabel="Remove Address"
        variant="danger"
        loading={deletingAddr}
      />

      <StoreFooter />
    </div>
  );
}
