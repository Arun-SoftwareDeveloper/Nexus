'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  ShoppingCart,
  Heart,
  Search,
  Camera,
  Bell,
  User,
  ChevronDown,
  Sparkles,
  Video,
  Scale,
  Crown,
  Menu,
  X,
  LogOut,
  Package,
  MapPin,
  Clock,
  TrendingUp,
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Tag,
  ArrowRight,
} from 'lucide-react';
import VisualSearchModal from '../search/VisualSearchModal';
import HumanConciergeModal from '../concierge/HumanConciergeModal';
import { ApiClient } from '@/lib/api-client';

interface StoreHeaderProps {
  cartCount?: number;
  onCartClick?: () => void;
}

export default function StoreHeader({ cartCount, onCartClick }: StoreHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Navigation & Dropdown states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);

  // Search & Suggestions states
  const [searchDepartment, setSearchDepartment] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  // User, Cart, Delivery Location & Preferences
  const [activeCurrency, setActiveCurrency] = useState<'INR' | 'USD' | 'EUR' | 'GBP' | 'AED'>('INR');
  const [currentUser, setCurrentUser] = useState<{ name?: string; firstName?: string; email?: string } | null>(null);
  const [dynamicCartCount, setDynamicCartCount] = useState<number>(cartCount ?? 0);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [deliveryLocation, setDeliveryLocation] = useState<string>('560001, Bengaluru');
  const [newPinInput, setNewPinInput] = useState('');

  // DOM Refs
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchAbortRef = useRef<AbortController | null>(null);

  // Load User, Cart & Notifications
  const loadUserData = useCallback(async () => {
    if (typeof window === 'undefined') return;

    // Load delivery location from local storage
    const savedPin = localStorage.getItem('nexus_delivery_pin');
    if (savedPin) setDeliveryLocation(savedPin);

    // Sync saved recent searches from local storage
    try {
      const storedRecent = localStorage.getItem('nexus_recent_searches');
      if (storedRecent) {
        setRecentSearches(JSON.parse(storedRecent));
      }
    } catch {
      // ignore
    }

    const token = localStorage.getItem('accessToken') || localStorage.getItem('nexus_token');
    if (!token) {
      setCurrentUser(null);
      setUnreadNotifications(0);
      setNotificationsList([]);

      // Check guest cart in localStorage if available
      try {
        const guestCart = localStorage.getItem('nexus_guest_cart');
        if (guestCart && cartCount === undefined) {
          const parsed = JSON.parse(guestCart);
          const totalQty = Array.isArray(parsed)
            ? parsed.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0)
            : 0;
          setDynamicCartCount(totalQty);
          return;
        }
      } catch {
        // ignore
      }

      if (cartCount === undefined) setDynamicCartCount(0);
      return;
    }

    try {
      // 1. Fetch authenticated user profile
      const meRes = await ApiClient.get('/api/me');
      if (meRes.success && meRes.data) {
        const first = meRes.data.firstName || meRes.data.name?.split(' ')[0] || '';
        const full = `${meRes.data.firstName || ''} ${meRes.data.lastName || ''}`.trim() || meRes.data.name || meRes.data.email;
        setCurrentUser({
          name: full,
          firstName: first || full,
          email: meRes.data.email,
        });
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    }

    try {
      // 2. Fetch authenticated cart count
      if (cartCount === undefined) {
        const cartRes = await ApiClient.get('/api/me/cart');
        if (cartRes.success && cartRes.data?.items) {
          const totalQty = cartRes.data.items.reduce((sum: number, item: any) => sum + (item.quantity || 1), 0);
          setDynamicCartCount(totalQty);
        }
      }
    } catch {
      // fallback
    }

    try {
      // 3. Fetch notifications
      const notifRes = await ApiClient.get('/api/me/notifications');
      if (notifRes.success && notifRes.data) {
        setNotificationsList(notifRes.data.notifications || []);
        setUnreadNotifications(notifRes.data.unreadCount || 0);
      }
    } catch {
      // fallback
    }
  }, [cartCount]);

  // Initial load and listeners for auth & cart changes across pages
  useEffect(() => {
    loadUserData();

    const handleAuthChange = () => loadUserData();
    const handleCartChange = () => loadUserData();
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'accessToken' || e.key === 'nexus_token' || e.key === 'nexus_guest_cart') {
        loadUserData();
      }
    };

    window.addEventListener('auth-change', handleAuthChange);
    window.addEventListener('cart-change', handleCartChange);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('cart-change', handleCartChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadUserData, pathname]);

  // Synchronize cart count prop if provided
  useEffect(() => {
    if (cartCount !== undefined) {
      setDynamicCartCount(cartCount);
    }
  }, [cartCount]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch search auto-suggestions with debounce & AbortController
  useEffect(() => {
    if (!searchFocused) return;

    if (searchAbortRef.current) {
      searchAbortRef.current.abort();
    }
    const controller = new AbortController();
    searchAbortRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        setSuggestionsLoading(true);
        const queryParam = encodeURIComponent(searchQuery.trim());
        const res = await fetch(`/api/products/search-suggestions?q=${queryParam}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success && json.data) {
          setSuggestions(json.data.suggestions || []);
          if (json.data.popularSearches?.length) {
            setPopularSearches(json.data.popularSearches);
          }
          if (json.data.recentSearches?.length) {
            setRecentSearches(json.data.recentSearches);
          }
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Failed to fetch search suggestions:', err);
        }
      } finally {
        setSuggestionsLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, searchFocused]);

  // Handle Search Submission
  const executeSearch = (query: string, department?: string) => {
    const q = query.trim();
    if (!q) return;

    // Save into recent searches in localStorage
    try {
      const updated = [q, ...recentSearches.filter((s) => s.toLowerCase() !== q.toLowerCase())].slice(0, 6);
      setRecentSearches(updated);
      localStorage.setItem('nexus_recent_searches', JSON.stringify(updated));
    } catch {
      // ignore
    }

    setSearchFocused(false);
    setMobileMenuOpen(false);

    const activeDept = department || searchDepartment;
    const params = new URLSearchParams();
    params.set('q', q);
    if (activeDept && activeDept !== 'all') {
      params.set('category', activeDept);
    }
    router.push(`/products?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchQuery);
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore network errors
    }
    try {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('nexus_token');
      localStorage.removeItem('nexus_user');
      localStorage.removeItem('nexus_guest_cart');
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setDynamicCartCount(0);
    setUserDropdownOpen(false);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth-change'));
      window.dispatchEvent(new CustomEvent('cart-change'));
    }
    router.push('/login');
  };

  // Update Pin code
  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinInput.trim().length >= 4) {
      const formatted = `${newPinInput.trim()}, India`;
      setDeliveryLocation(formatted);
      localStorage.setItem('nexus_delivery_pin', formatted);
      setLocationModalOpen(false);
      setNewPinInput('');
    }
  };

  return (
    <>
      {/* 1. Global Announcement / Utility Strip */}
      <div className="bg-[#131921] text-white py-1.5 px-4 text-xs tracking-wide border-b border-[#232F3E] z-40 relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[11px] sm:text-xs">
          <div className="hidden md:flex items-center gap-2 text-gray-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>24x7 Customer Support: 1800-NEXUS-CARE</span>
          </div>

          <div className="flex-1 text-center flex items-center justify-center gap-2">
            <span className="text-[#F3A847] font-bold">COMPLIMENTARY SHIPPING</span>
            <span className="hidden sm:inline text-gray-200">Across India on Orders Over ₹499</span>
            <span className="text-gray-400">|</span>
            <span className="text-white font-medium">Extra 10% Off Code: <span className="text-[#F3A847] font-bold">SAVE10</span></span>
          </div>

          <div className="hidden lg:flex items-center gap-4 text-gray-300">
            <Link href="/help" className="hover:text-white transition flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-[#F3A847]" />
              <span>Help Centre</span>
            </Link>
            <span>•</span>
            <Link href="/account/rewards" className="hover:text-white transition flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-[#F3A847]" />
              <span>Privé Club</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Main Amazon-Style Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#131921] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* A. Brand Logo & Location Indicator */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-gray-200 hover:text-white rounded-md hover:bg-[#232F3E] transition"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-1.5 group py-1 px-1 sm:px-1.5 rounded hover:ring-1 hover:ring-white transition shrink-0">
              <img
                src="/images/nexus-logo.jpg"
                alt="NEXUS"
                className="h-8 sm:h-9 w-auto object-contain rounded"
              />
            </Link>

            {/* Delivery Location Selector (Amazon Style) */}
            <button
              onClick={() => setLocationModalOpen(true)}
              className="hidden md:flex items-center gap-1.5 py-1.5 px-2 rounded hover:ring-1 hover:ring-white text-left transition"
              title="Change Delivery Location"
            >
              <MapPin className="w-4 h-4 text-gray-300 mt-2 flex-shrink-0" />
              <div className="leading-tight">
                <span className="text-[11px] text-gray-300 block">Deliver to</span>
                <span className="text-xs font-bold text-white block max-w-[110px] truncate">
                  {deliveryLocation}
                </span>
              </div>
            </button>
          </div>

          {/* B. Central Amazon-Style Search Bar with Department Selector & Live Auto-Suggestions */}
          <div ref={searchContainerRef} className="flex-1 max-w-3xl relative mx-1 sm:mx-2">
            <form onSubmit={handleSearchSubmit} className="flex items-center w-full rounded-md overflow-hidden bg-white shadow-inner">
              {/* Department Dropdown */}
              <select
                value={searchDepartment}
                onChange={(e) => setSearchDepartment(e.target.value)}
                className="bg-[#E6E6E6] hover:bg-[#D4D4D4] text-[#0F1111] text-xs font-medium px-2.5 py-2.5 border-r border-gray-300 focus:outline-none cursor-pointer hidden sm:block transition"
              >
                <option value="all">All Departments</option>
                <option value="fashion">Fashion & Apparel</option>
                <option value="electronics">Electronics & Gadgets</option>
                <option value="home-kitchen">Home & Kitchen</option>
                <option value="beauty">Beauty & Grooming</option>
                <option value="sports">Sports & Fitness</option>
              </select>

              {/* Main Search Input */}
              <div className="flex-1 relative flex items-center">
                <input
                  type="text"
                  placeholder="Search 20,000+ luxury & everyday products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchFocused(false);
                  }}
                  className="w-full px-3 py-2 text-xs sm:text-sm text-[#0F1111] placeholder-gray-500 focus:outline-none"
                />

                {/* Clear search query button */}
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSuggestions([]);
                    }}
                    className="p-1 text-gray-400 hover:text-gray-700 mr-1"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Visual Camera Search Trigger */}
                <button
                  type="button"
                  onClick={() => setVisualSearchOpen(true)}
                  className="p-1.5 text-gray-500 hover:text-[#131921] mr-1.5 hover:bg-gray-100 rounded transition"
                  title="Search by Photo (AI Visual Search)"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              {/* Search Submit Button */}
              <button
                type="submit"
                className="bg-[#F3A847] hover:bg-[#E29227] text-[#131921] px-4 py-2.5 sm:py-3 transition flex items-center justify-center flex-shrink-0"
                aria-label="Submit Search"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              </button>
            </form>

            {/* Live Auto-Suggest Overlay */}
            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 overflow-hidden text-[#0F1111] animate-in fade-in slide-in-from-top-1">
                {/* 1. Loading indicator */}
                {suggestionsLoading && (
                  <div className="p-3 text-xs text-gray-400 flex items-center justify-center gap-2 border-b border-gray-100">
                    <span className="w-3 h-3 rounded-full border-2 border-[#F3A847] border-t-transparent animate-spin" />
                    <span>Searching catalog...</span>
                  </div>
                )}

                {/* 2. Direct Matching Products / Categories */}
                {suggestions.length > 0 && (
                  <div className="py-2 divide-y divide-gray-100">
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      Suggestions
                    </div>
                    {suggestions.slice(0, 6).map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          if (item.slug) {
                            setSearchFocused(false);
                            router.push(`/products/${item.slug}`);
                          } else {
                            executeSearch(item.text);
                          }
                        }}
                        className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer transition"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt=""
                            className="w-8 h-8 rounded object-cover flex-shrink-0 border border-gray-100"
                          />
                        ) : (
                          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-gray-900 truncate">{item.text}</p>
                          {item.brand && (
                            <p className="text-[10px] text-gray-500 truncate">in {item.brand}</p>
                          )}
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-300" />
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. Recent Searches */}
                {recentSearches.length > 0 && !searchQuery && (
                  <div className="py-2 border-t border-gray-100">
                    <div className="flex items-center justify-between px-3 py-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Recent Searches
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRecentSearches([]);
                          localStorage.removeItem('nexus_recent_searches');
                        }}
                        className="text-[10px] text-gray-400 hover:text-red-600 font-semibold"
                      >
                        Clear
                      </button>
                    </div>
                    {recentSearches.map((term, i) => (
                      <div
                        key={i}
                        onClick={() => executeSearch(term)}
                        className="flex items-center justify-between px-3 py-1.5 hover:bg-gray-50 cursor-pointer text-xs text-gray-700"
                      >
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          <span>{term}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. Popular / Trending Searches */}
                {popularSearches.length > 0 && !searchQuery && (
                  <div className="py-2 bg-gray-50 border-t border-gray-100">
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-[#F3A847]" /> Trending in Luxury
                    </div>
                    <div className="flex flex-wrap gap-1.5 px-3 py-2">
                      {popularSearches.map((term, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => executeSearch(term)}
                          className="px-2.5 py-1 text-xs bg-white border border-gray-200 rounded-full hover:border-[#F3A847] hover:text-[#131921] transition font-medium"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* C. Right Hand Actions: Currency, Sign In/Account, Returns & Orders, Cart */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            
            {/* Currency Selector */}
            <select
              value={activeCurrency}
              onChange={(e) => setActiveCurrency(e.target.value as any)}
              className="bg-transparent text-white text-xs font-semibold px-1 py-1 rounded hover:ring-1 hover:ring-white cursor-pointer focus:outline-none hidden xl:block"
            >
              <option value="INR" className="text-black">₹ INR</option>
              <option value="USD" className="text-black">$ USD</option>
              <option value="EUR" className="text-black">€ EUR</option>
              <option value="GBP" className="text-black">£ GBP</option>
            </select>

            {/* Notification Bell Dropdown */}
            <div className="relative" ref={notifDropdownRef}>
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-1.5 rounded hover:ring-1 hover:ring-white transition relative text-gray-200 hover:text-white"
                title="Notifications"
                aria-label="Notification Centre"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute 0 top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#F3A847] text-[#131921] text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50 text-[#0F1111] animate-in fade-in">
                  <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-100">
                    <span className="font-serif text-sm font-bold text-[#131921]">Notifications</span>
                    {unreadNotifications > 0 && (
                      <button
                        onClick={async () => {
                          setUnreadNotifications(0);
                          await ApiClient.patch('/api/me/notifications', { markAll: true });
                        }}
                        className="text-[10px] text-gray-500 hover:text-black font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                    {notificationsList.length === 0 ? (
                      <div className="p-6 text-center text-xs text-gray-400">
                        No notifications yet.
                      </div>
                    ) : (
                      notificationsList.slice(0, 5).map((n) => (
                        <Link
                          key={n._id || n.id}
                          href={n.deepLink || '/notifications'}
                          onClick={() => setNotificationsOpen(false)}
                          className="block p-3 hover:bg-gray-50 transition text-left"
                        >
                          <div className="flex items-center gap-1.5">
                            {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#F3A847]" />}
                            <span className="text-xs font-semibold text-gray-900 truncate">{n.title}</span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{n.message}</p>
                        </Link>
                      ))
                    )}
                  </div>
                  <div className="p-2 border-t border-gray-100 text-center">
                    <Link
                      href="/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs font-semibold text-[#131921] hover:text-[#F3A847] transition block py-1"
                    >
                      View All Notifications →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Amazon-Style Account & Lists 2-Line Container */}
            <div className="relative" ref={userDropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="py-1 px-2 rounded hover:ring-1 hover:ring-white text-left transition flex items-center gap-1 text-white"
              >
                <div className="leading-tight">
                  <span className="text-[11px] text-gray-300 block">
                    {currentUser ? `Hello, ${currentUser.firstName || 'Customer'}` : 'Hello, sign in'}
                  </span>
                  <span className="text-xs font-bold text-white flex items-center gap-0.5">
                    Account & Lists <ChevronDown className="w-3 h-3 text-gray-400" />
                  </span>
                </div>
              </button>

              {/* Hover / Click Dropdown Menu */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-gray-200 py-3 z-50 text-[#0F1111] animate-in fade-in slide-in-from-top-1">
                  {/* Top Call to Action if Guest */}
                  {!currentUser ? (
                    <div className="px-4 pb-3 border-b border-gray-200 text-center">
                      <Link
                        href="/login"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block w-full py-2 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] text-xs font-bold rounded-lg shadow-sm transition"
                      >
                        Sign in
                      </Link>
                      <p className="text-[11px] text-gray-600 mt-2">
                        New customer?{' '}
                        <Link
                          href="/signup"
                          onClick={() => setUserDropdownOpen(false)}
                          className="text-blue-600 hover:underline font-semibold"
                        >
                          Start here.
                        </Link>
                      </p>
                    </div>
                  ) : (
                    <div className="px-4 pb-3 border-b border-gray-200">
                      <p className="text-xs font-bold text-gray-900 truncate">
                        {currentUser.name || 'Valued Customer'}
                      </p>
                      <p className="text-[11px] text-gray-500 truncate">{currentUser.email}</p>
                    </div>
                  )}

                  {/* Dual Column Menu: Your Lists & Your Account */}
                  <div className="grid grid-cols-2 gap-4 px-4 py-3">
                    {/* Left Column: Your Lists */}
                    <div className="space-y-2 border-r border-gray-100 pr-2">
                      <div className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
                        Your Lists
                      </div>
                      <Link
                        href="/wishlist"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Your Wishlist
                      </Link>
                      <Link
                        href="/compare"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Product Comparison
                      </Link>
                      <Link
                        href="/try-on"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        AI Saved Looks
                      </Link>
                    </div>

                    {/* Right Column: Your Account */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
                        Your Account
                      </div>
                      <Link
                        href="/account"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Your Account
                      </Link>
                      <Link
                        href="/account/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Your Orders
                      </Link>
                      <Link
                        href="/account/rewards"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Privé Rewards
                      </Link>
                      <Link
                        href="/account/notifications/preferences"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Preferences
                      </Link>
                      <Link
                        href="/help"
                        onClick={() => setUserDropdownOpen(false)}
                        className="block text-xs text-gray-600 hover:text-[#131921] hover:underline"
                      >
                        Customer Service
                      </Link>
                    </div>
                  </div>

                  {/* Sign Out Action */}
                  {currentUser && (
                    <div className="border-t border-gray-200 pt-2 px-4">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between text-xs text-red-600 hover:bg-red-50 p-2 rounded-lg font-semibold transition text-left"
                      >
                        <span>Sign Out of NEXUS</span>
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Amazon-Style Returns & Orders 2-Line Link */}
            <Link
              href={currentUser ? '/account/orders' : '/login?redirect=/account/orders'}
              className="py-1 px-2 rounded hover:ring-1 hover:ring-white text-left transition hidden sm:block text-white"
            >
              <div className="leading-tight">
                <span className="text-[11px] text-gray-300 block">Returns</span>
                <span className="text-xs font-bold text-white block">& Orders</span>
              </div>
            </Link>

            {/* Amazon-Style Shopping Cart Button with Count Badge & Label */}
            <button
              onClick={() => {
                if (onCartClick) {
                  onCartClick();
                } else {
                  router.push('/cart');
                }
              }}
              className="py-1 px-1.5 sm:px-2.5 rounded hover:ring-1 hover:ring-white text-white flex items-end gap-1 sm:gap-1.5 transition ml-0.5"
              aria-label="View Shopping Cart"
            >
              <div className="relative">
                <ShoppingCart className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[1.8]" />
                <span className="absolute -top-1 -right-1 sm:left-3.5 w-4 h-4 rounded-full bg-[#F3A847] text-[#131921] text-[10px] font-black flex items-center justify-center leading-none">
                  {dynamicCartCount}
                </span>
              </div>
              <span className="text-xs font-bold hidden md:inline leading-none mb-1">
                Cart
              </span>
            </button>
          </div>
        </div>

        {/* 3. Secondary Amazon Navigation Sub-Bar (Departments, Deals, AI Studio) */}
        <div className="bg-[#232F3E] text-gray-200 px-4 py-1.5 text-xs font-medium border-t border-[#37475A]">
          <div className="max-w-7xl mx-auto flex items-center justify-between overflow-x-auto no-scrollbar gap-4 sm:gap-6">
            
            {/* Left: 'All' Hamburger Drawer Toggle & Quick Links */}
            <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="flex items-center gap-1.5 py-1 px-2 rounded hover:ring-1 hover:ring-white text-white font-bold transition"
              >
                <Menu className="w-4 h-4" />
                <span>All</span>
              </button>

              <Link
                href="/products?dealsOnly=true"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-[#F3A847] font-bold transition flex items-center gap-1"
              >
                <Tag className="w-3.5 h-3.5 text-[#F3A847]" />
                <span>Today's Deals</span>
              </Link>

              <Link
                href="/products?sort=best-selling"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-white transition"
              >
                Best Sellers
              </Link>

              <Link
                href="/products?category=mens-clothing"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-white transition hidden md:inline"
              >
                Men's Fashion
              </Link>

              <Link
                href="/products?category=womens-clothing"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-white transition hidden md:inline"
              >
                Women's Fashion
              </Link>

              <Link
                href="/products?category=smartphones"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-white transition hidden md:inline"
              >
                Electronics
              </Link>

              <Link
                href="/products?category=kitchen-appliances"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-white transition hidden lg:inline"
              >
                Home & Kitchen
              </Link>

              <Link
                href="/try-on"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-emerald-300 font-semibold transition flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>Virtual Fitting Room</span>
              </Link>

              <Link
                href="/live"
                className="py-1 px-1.5 rounded hover:ring-1 hover:ring-white text-rose-300 font-semibold transition flex items-center gap-1 hidden sm:flex"
              >
                <Video className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                <span>Live Runway</span>
              </Link>
            </div>

            {/* Right: Human Concierge Stylist & Customer Service */}
            <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0 text-gray-300 text-[11px] sm:text-xs">
              <button
                onClick={() => setConciergeModalOpen(true)}
                className="py-0.5 px-2.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-300 font-semibold transition flex items-center gap-1.5 text-[11px]"
                title="Talk directly with our in-house master tailor and styling team"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>💬 Talk to a Stylist</span>
              </button>

              <Link href="/help" className="hover:text-white transition hidden md:inline">
                Customer Care
              </Link>
              <Link href="/seller" className="hover:text-white transition hidden lg:inline">
                Sell on NEXUS
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* 4. Delivery Location Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 text-[#0F1111]">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#F3A847]" />
                <h3 className="font-serif text-lg font-bold text-gray-900">Choose your location</h3>
              </div>
              <button
                onClick={() => setLocationModalOpen(false)}
                className="p-1 rounded-full text-gray-400 hover:text-black hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600 mt-3">
              Delivery options and speeds may vary based on your location in India. Enter your PIN code to see real-time inventory and delivery estimates.
            </p>

            <form onSubmit={handleSavePin} className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit PIN code (e.g. 560001)"
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                maxLength={6}
                className="flex-1 px-3 py-2 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] text-xs font-bold rounded-lg transition"
              >
                Apply
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-gray-100">
              <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                Popular Cities
              </p>
              <div className="flex flex-wrap gap-2">
                {['560001 (Bengaluru)', '110001 (Delhi)', '400001 (Mumbai)', '600001 (Chennai)', '500001 (Hyderabad)'].map(
                  (city, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setDeliveryLocation(city);
                        localStorage.setItem('nexus_delivery_pin', city);
                        setLocationModalOpen(false);
                      }}
                      className="px-2.5 py-1 text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-full transition text-gray-700"
                    >
                      {city}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Mobile Navigation Drawer (Full Amazon-Style) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="fixed inset-y-0 left-0 w-full max-w-xs bg-white shadow-2xl flex flex-col justify-between overflow-y-auto text-[#0F1111]">
            <div>
              {/* Drawer Top Header */}
              <div className="bg-[#232F3E] text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="w-6 h-6 text-gray-300" />
                  <div className="leading-tight">
                    <span className="text-[11px] text-gray-300 block">
                      {currentUser ? `Hello, ${currentUser.firstName || 'Customer'}` : 'Hello, sign in'}
                    </span>
                    <span className="text-sm font-bold text-white block">
                      Browse NEXUS
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-gray-300 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Search */}
              <div className="p-3 border-b border-gray-200 bg-gray-50">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search 20,000+ items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#F3A847]"
                  />
                </form>
              </div>

              {/* Drawer Navigation Sections */}
              <div className="p-3 space-y-4">
                {/* Trending & Special Sections */}
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-1">
                    Trending & Highlights
                  </h4>
                  <div className="space-y-0.5">
                    <Link
                      href="/products?dealsOnly=true"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#E29227] hover:bg-gray-50"
                    >
                      <Tag className="w-4 h-4" />
                      <span>Today's Deals</span>
                    </Link>
                    <Link
                      href="/products?sort=best-selling"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs font-semibold text-gray-800 hover:bg-gray-50"
                    >
                      Best Sellers
                    </Link>
                    <Link
                      href="/try-on"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-emerald-600 hover:bg-gray-50"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-500" />
                      <span>AI Virtual Try-On Studio</span>
                    </Link>
                    <Link
                      href="/live"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-gray-50"
                    >
                      <Video className="w-4 h-4 text-rose-500 animate-pulse" />
                      <span>Live Runway Shows</span>
                    </Link>
                  </div>
                </div>

                {/* Shop by Department */}
                <div className="border-t border-gray-200 pt-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-1">
                    Shop By Department
                  </h4>
                  <div className="space-y-0.5">
                    <Link
                      href="/products"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      All 20,000+ Products
                    </Link>
                    <Link
                      href="/products?category=mens-clothing"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Men's Clothing & Suits
                    </Link>
                    <Link
                      href="/products?category=womens-clothing"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Women's Fashion & Dresses
                    </Link>
                    <Link
                      href="/products?category=smartphones"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Electronics & Smart Devices
                    </Link>
                    <Link
                      href="/products?category=kitchen-appliances"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Home & Kitchen
                    </Link>
                    <Link
                      href="/products?category=skincare"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Beauty & Personal Care
                    </Link>
                  </div>
                </div>

                {/* Help & Settings */}
                <div className="border-t border-gray-200 pt-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2 mb-1">
                    Help & Settings
                  </h4>
                  <div className="space-y-0.5">
                    <Link
                      href="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Your Account
                    </Link>
                    <Link
                      href="/account/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Your Orders
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Your Wishlist
                    </Link>
                    <Link
                      href="/help"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs text-gray-800 hover:bg-gray-50"
                    >
                      Customer Service & FAQs
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile Footer / Auth Controls */}
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              {currentUser ? (
                <div className="space-y-2">
                  <div className="px-1">
                    <p className="text-xs font-bold text-gray-900">{currentUser.name}</p>
                    <p className="text-[10px] text-gray-500">{currentUser.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full py-2 text-center text-xs font-semibold text-red-600 bg-white border border-gray-200 hover:bg-red-50 rounded-lg transition"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center text-xs font-bold bg-[#F3A847] hover:bg-[#E29227] text-[#131921] rounded-lg transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2.5 text-center text-xs font-semibold bg-white border border-gray-300 text-gray-800 hover:bg-gray-100 rounded-lg transition"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. Visual Search Modal */}
      <VisualSearchModal isOpen={visualSearchOpen} onClose={() => setVisualSearchOpen(false)} />

      {/* 7. Human Stylist & Concierge Modal */}
      <HumanConciergeModal isOpen={conciergeModalOpen} onClose={() => setConciergeModalOpen(false)} />
    </>
  );
}
