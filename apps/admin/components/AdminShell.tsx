'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  Package,
  Users,
  BadgeIndianRupee,
  FileText,
  Settings,
  Tag,
  ArrowUpRight,
  LogOut,
  Bell,
  Search,
  LineChart,
  Warehouse,
  Truck,
  Building2,
  Megaphone,
  RotateCcw,
  CreditCard,
  FileSpreadsheet,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Sparkles,
  Store,
  PlayCircle,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  GitFork,
  Activity,
  Sliders,
  DollarSign,
  Menu,
  X,
  Layers,
  Filter,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface AdminShellProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

interface PillarItem {
  href: string;
  label: string;
  icon: any;
  badge?: string;
  keywords?: string[];
}

interface BusinessPillar {
  id: string;
  pillarTitle: string;
  icon: any;
  badge?: string;
  items: PillarItem[];
}

const BUSINESS_PILLARS: BusinessPillar[] = [
  {
    id: 'overview',
    pillarTitle: 'Overview',
    icon: LayoutDashboard,
    badge: 'Live',
    items: [
      { href: '/', label: 'Operations Dashboard', icon: LayoutDashboard, keywords: ['overview', 'telemetry', 'dispatch', 'kpis'] },
      { href: '/ceo-dashboard', label: 'Executive Analytics', icon: LineChart, keywords: ['boardroom', 'revenue', 'financials'] },
      { href: '/seller/dashboard', label: 'Seller Central', icon: Store, keywords: ['merchants', 'stores', 'marketplace'] },
      { href: '/ai-copilot', label: 'AI Copilot', icon: Sparkles, badge: 'AI', keywords: ['agent', 'orchestrator', 'chat'] },
    ],
  },
  {
    id: 'orders-logistics',
    pillarTitle: 'Orders & Logistics',
    icon: ShoppingCart,
    items: [
      { href: '/orders', label: 'Orders Pipeline', icon: ShoppingCart, badge: 'Live', keywords: ['shiprocket', 'awb', 'dispatch', 'processing'] },
      { href: '/orders/returns', label: 'Returns & Exchanges', icon: RotateCcw, keywords: ['refunds', 'reversals', 'claims'] },
      { href: '/courier-intelligence', label: 'Courier Routing', icon: Truck, keywords: ['bluedart', 'delhivery', 'ecom express', 'serviceability'] },
      { href: '/courier-support', label: 'Delivery Support', icon: HelpCircle, keywords: ['ndr', 'tickets', 'customer disputes'] },
    ],
  },
  {
    id: 'catalog-inventory',
    pillarTitle: 'Catalogue & Inventory',
    icon: Package,
    items: [
      { href: '/products', label: 'Products & SKUs', icon: Package, badge: '20k+', keywords: ['catalog', 'items', 'variants'] },
      { href: '/products/new', label: 'Add New Product', icon: Package, keywords: ['add', 'create', 'sku'] },
      { href: '/products/intelligence', label: 'Catalogue Intelligence', icon: Sparkles, keywords: ['seo', 'pricing', 'optimization'] },
      { href: '/inventory', label: 'Inventory & Stock', icon: Boxes, keywords: ['stock', 'levels', 'low stock', 'reserve'] },
      { href: '/inventory/ai-control', label: 'AI Replenishment', icon: Sparkles, keywords: ['automated reorder', 'forecasting'] },
      { href: '/warehouses', label: 'Warehouses', icon: Warehouse, keywords: ['fulfillment centers', 'depots'] },
      { href: '/vendors', label: 'Vendors & Brands', icon: Building2, keywords: ['suppliers', 'brands'] },
    ],
  },
  {
    id: 'customers-support',
    pillarTitle: 'Customers & Support',
    icon: Users,
    items: [
      { href: '/customer-service', label: 'Customer Service Desk', icon: HelpCircle, badge: 'AI', keywords: ['support', 'tickets', 'concierge', 'inquiries'] },
      { href: '/customers', label: 'Customer Directory', icon: Users, keywords: ['profiles', 'accounts', 'ltv', 'buyers'] },
      { href: '/customers/intelligence', label: 'RFM Segments', icon: Sparkles, keywords: ['vip', 'champions', 'churn risk'] },
      { href: '/onboarding', label: 'Guided Walkthroughs', icon: PlayCircle, keywords: ['tutorials', 'video', 'education'] },
      { href: '/tenants', label: 'Brand Portals', icon: Building2, keywords: ['tenants', 'organizations'] },
    ],
  },
  {
    id: 'growth-finance',
    pillarTitle: 'Growth & Finance',
    icon: TrendingUp,
    items: [
      { href: '/marketing/campaigns', label: 'Campaigns', icon: Megaphone, keywords: ['broadcasts', 'email', 'sms', 'whatsapp'] },
      { href: '/marketing/demo-trigger', label: 'Live Demo Trigger', icon: Sparkles, badge: 'Demo', keywords: ['recruiter', 'demo', 'test', 'sms', 'email', 'whatsapp'] },
      { href: '/marketing/abandoned-carts', label: 'Abandoned Carts', icon: ShoppingCart, keywords: ['reminders', 'cart recovery'] },
      { href: '/coupons', label: 'Coupons & Promos', icon: Tag, keywords: ['vouchers', 'discounts', 'save10'] },
      { href: '/marketing/workflows', label: 'Automations', icon: GitFork, keywords: ['triggers', 'actions', 'workflows'] },
      { href: '/finance', label: 'Finance & GST Ledgers', icon: BadgeIndianRupee, keywords: ['tax invoices', 'b2b gst', 'reconciliation'] },
      { href: '/finance/payments', label: 'Payment Settlements', icon: CreditCard, keywords: ['razorpay', 'cod reconciliation', 'refunds'] },
      { href: '/analytics/sales', label: 'Sales Analytics', icon: TrendingUp, keywords: ['daily trends', 'gross to net', 'aov'] },
      { href: '/reports', label: 'Export & Reports', icon: FileSpreadsheet, keywords: ['csv export', 'excel', 'scheduled dumps'] },
    ],
  },
  {
    id: 'settings-security',
    pillarTitle: 'Settings & Security',
    icon: ShieldCheck,
    items: [
      { href: '/settings', label: 'Store Settings', icon: Settings, keywords: ['currency', 'pin code rates', 'maintenance'] },
      { href: '/admin/users', label: 'Staff & Roles', icon: ShieldCheck, keywords: ['rbac', 'super admin', 'access control'] },
      { href: '/approvals', label: 'Approvals Queue', icon: FileCheck2, badge: 'Gov', keywords: ['dual control', 'authorizations'] },
      { href: '/audit', label: 'Security & Audit Logs', icon: FileText, keywords: ['compliance', 'login history', 'audit trail'] },
      { href: '/marketing/providers', label: 'API Integrations', icon: Activity, keywords: ['third party', 'webhooks', 'credentials'] },
      { href: '/feature-flags', label: 'Feature Flags', icon: Sliders, keywords: ['a/b testing', 'toggles', 'beta'] },
      { href: '/notifications', label: 'Notification Settings', icon: Bell, keywords: ['alerts', 'push', 'email templates'] },
    ],
  },
];

export function AdminShell({
  children,
  title,
  subtitle,
  actions,
}: AdminShellProps) {
  const pathname = usePathname();

  // Navigation search & accordion state
  const [navSearch, setNavSearch] = useState('');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedPillars, setExpandedPillars] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('nexus_admin_sidebar_collapsed');
      if (saved === 'true') setSidebarCollapsed(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('nexus_admin_sidebar_collapsed', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Live Notifications State
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    href: string;
    timestamp: string;
    unread: boolean;
    priority: string;
  }>>([]);
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/admin/notifications');
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data?.notifications)) {
          setNotifications(json.data.notifications);
        }
      }
    } catch {
      // Non-blocking polling notice
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const visibleNotifications = notifications.filter((n) => !dismissedIds[n.id]);
  const unreadNotifCount = visibleNotifications.filter((n) => n.unread).length;

  // Auto-expand the pillar that contains the active route on mount/pathname change
  useEffect(() => {
    const currentActivePillar = BUSINESS_PILLARS.find((pillar) =>
      pillar.items.some((item) =>
        item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
      )
    );

    if (currentActivePillar) {
      setExpandedPillars((prev) => ({
        ...prev,
        [currentActivePillar.id]: true,
      }));
    }
  }, [pathname]);

  const togglePillar = (pillarId: string) => {
    setExpandedPillars((prev) => ({
      ...prev,
      [pillarId]: !prev[pillarId],
    }));
  };

  const handleExpandAll = () => {
    const allExpanded = BUSINESS_PILLARS.reduce(
      (acc, p) => ({ ...acc, [p.id]: true }),
      {}
    );
    setExpandedPillars(allExpanded);
  };

  const handleCollapseAll = () => {
    setExpandedPillars({});
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_admin_token');
    window.location.href = '/auth/login';
  };

  // Filter pillars & items based on real-time search
  const filteredPillars = useMemo(() => {
    if (!navSearch.trim()) return BUSINESS_PILLARS;

    const term = navSearch.toLowerCase().trim();
    return BUSINESS_PILLARS.map((pillar) => {
      const matchingItems = pillar.items.filter(
        (item) =>
          item.label.toLowerCase().includes(term) ||
          item.href.toLowerCase().includes(term) ||
          item.keywords?.some((k) => k.toLowerCase().includes(term))
      );
      return {
        ...pillar,
        items: matchingItems,
      };
    }).filter((pillar) => pillar.items.length > 0);
  }, [navSearch]);

  const totalMatchingItems = useMemo(() => {
    return filteredPillars.reduce((acc, p) => acc + p.items.length, 0);
  }, [filteredPillars]);

  return (
    <div className="min-h-screen flex bg-[#F8F9FA] text-[#1A1A1A]">
      {/* Mobile Drawer Overlay */}
      {mobileDrawerOpen && (
        <div
          onClick={() => setMobileDrawerOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition"
        />
      )}

      {/* Enterprise Modular Navigation Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-screen w-72 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-72'
        } bg-[#131921] text-white flex flex-col justify-between shrink-0 border-r border-[#232F3E] transition-all duration-200 ${
          mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Logo & Platform Info Header */}
          <div
            className={`p-4 border-b border-[#232F3E] flex items-center shrink-0 bg-[#0E131A] ${
              sidebarCollapsed ? 'lg:justify-center lg:px-2 lg:flex-col lg:gap-2' : 'justify-between'
            }`}
          >
            <Link href="/" className="flex items-center gap-2.5 min-w-0" title="NEXUS Enterprise">
              <img
                src="/images/nexus-icon.png"
                alt="NEXUS"
                className="w-8 h-8 rounded-lg object-contain bg-[#0E131A] shrink-0"
              />
              <div className={sidebarCollapsed ? 'lg:hidden' : ''}>
                <span className="font-bold text-sm tracking-wider block text-white truncate">
                  NEXUS ENTERPRISE
                </span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest block truncate">
                  Operations Console
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              aria-label={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="hidden lg:inline-flex p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4 text-[#F3A847]" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => setMobileDrawerOpen(false)}
              className="lg:hidden p-1 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Access Strip */}
          {sidebarCollapsed ? (
            <div className="hidden lg:flex p-2 border-b border-[#232F3E] bg-[#161F2B] justify-center shrink-0">
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                title="Expand to search menu & tools"
                aria-label="Expand to search menu & tools"
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          ) : null}
          <div className={`p-3 border-b border-[#232F3E] bg-[#161F2B] shrink-0 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search menu & tools..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                autoComplete="off"
                suppressHydrationWarning
                className="w-full pl-8 pr-7 py-1.5 bg-[#0E131A] border border-[#2B394A] rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#F3A847]"
              />
              {navSearch && (
                <button
                  onClick={() => setNavSearch('')}
                  className="absolute right-2 top-2 text-gray-400 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-[10px] text-gray-400">
              <span>{navSearch ? `${totalMatchingItems} matches` : 'Workspace Menu'}</span>
              <div className="flex gap-2">
                <button
                  onClick={handleExpandAll}
                  className="hover:text-[#F3A847] transition"
                >
                  Expand
                </button>
                <span>&bull;</span>
                <button
                  onClick={handleCollapseAll}
                  className="hover:text-[#F3A847] transition"
                >
                  Collapse
                </button>
              </div>
            </div>
          </div>

          {/* 12 Business Pillars Accordion List */}
          <nav className="p-2 space-y-1 overflow-y-auto flex-1 text-xs divide-y divide-[#1D2633]/60 scrollbar-thin">
            {filteredPillars.map((pillar) => {
              const PillarIcon = pillar.icon;
              const isPillarActive = pillar.items.some((item) =>
                item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
              );
              const isOpen = navSearch ? true : (expandedPillars[pillar.id] ?? isPillarActive);

              return (
                <div key={pillar.id} className="pt-1.5 pb-1">
                  {sidebarCollapsed && (
                    <Link
                      href={pillar.items[0]?.href || '/'}
                      title={pillar.pillarTitle}
                      aria-label={pillar.pillarTitle}
                      className={`hidden lg:flex items-center justify-center p-2.5 rounded-xl mx-auto w-11 h-11 transition ${
                        isPillarActive
                          ? 'bg-[#F3A847] text-[#131921] shadow-xs'
                          : 'text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <PillarIcon className="w-4 h-4 shrink-0" />
                    </Link>
                  )}

                  {/* Pillar Accordion Header */}
                  <button
                    onClick={() => togglePillar(pillar.id)}
                    className={`${sidebarCollapsed ? 'lg:hidden' : ''} w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition ${
                      isPillarActive
                        ? 'bg-[#1C2636] text-white font-bold'
                        : 'text-gray-300 hover:bg-white/5 hover:text-white font-semibold'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PillarIcon
                        className={`w-4 h-4 shrink-0 ${
                          isPillarActive ? 'text-[#F3A847]' : 'text-gray-400'
                        }`}
                      />
                      <span className="truncate text-xs tracking-tight">
                        {pillar.pillarTitle}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-1">
                      {pillar.badge && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-400/20 text-[#F3A847] font-bold">
                          {pillar.badge}
                        </span>
                      )}
                      {isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Pillar Sub-items */}
                  {isOpen && (
                    <div className={`${sidebarCollapsed ? 'lg:hidden' : ''} mt-1 ml-4 pl-2.5 border-l border-[#2B394A] space-y-0.5`}>
                      {pillar.items.map((item) => {
                        const ItemIcon = item.icon;
                        const isItemActive =
                          item.href === '/'
                            ? pathname === '/'
                            : pathname.startsWith(item.href);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileDrawerOpen(false)}
                            className={`flex items-center justify-between px-2.5 py-1.5 rounded-md transition text-xs ${
                              isItemActive
                                ? 'bg-[#F3A847] text-[#131921] font-bold shadow-xs'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ItemIcon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                              <span className="truncate">{item.label}</span>
                            </div>

                            {item.badge && !isItemActive && (
                              <span className="ml-1 px-1 py-0.2 rounded text-[9px] bg-gray-700 text-gray-300 font-mono">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* User Card & Logout Footer */}
          {sidebarCollapsed && (
            <div className="hidden lg:flex p-3 border-t border-[#232F3E] bg-[#0E131A] justify-center shrink-0">
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-white/5 transition"
                title="Sign Out (arunramasamy1711@gmail.com)"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className={`p-3 border-t border-[#232F3E] bg-[#0E131A] text-[11px] space-y-1.5 shrink-0 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px]">Super Administrator</span>
              <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[9px] font-bold">
                Online
              </span>
            </div>
            <div className="font-semibold text-white truncate text-xs">
              arunramasamy1711@gmail.com
            </div>
            <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono pt-1">
              <span className="text-gray-400 truncate max-w-[120px]">
                Nexus Org (Main)
              </span>
              <button
                onClick={handleLogout}
                className="text-red-400 hover:text-red-300 flex items-center gap-1 transition"
                title="Sign Out"
              >
                <LogOut className="w-3 h-3" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-[#E8E8E4] px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex flex-wrap justify-between items-center sticky top-0 z-20 shadow-xs gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 text-gray-600 hover:text-black rounded-lg border border-gray-200 shrink-0"
              aria-label="Open Navigation Drawer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <h1 className="text-base sm:text-lg lg:text-xl font-bold text-[#131921] truncate">
                  {title}
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-xs font-semibold shrink-0">
                  ● System Ready
                </span>
              </div>
              {subtitle && (
                <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 max-w-2xl truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
            {actions}

            {/* Live Notification Center Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  if (!notifOpen) fetchNotifications();
                }}
                className="relative p-2 bg-[#FAFAF8] border border-[#E8E8E4] hover:border-[#1A1A2E] rounded-lg text-gray-700 hover:text-[#1A1A2E] transition shadow-xs"
                title="Atelier Notifications & New Orders"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow animate-pulse">
                    {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E8E8E4] rounded-2xl shadow-2xl z-40 overflow-hidden">
                    <div className="px-4 py-3 bg-[#131921] text-white flex items-center justify-between">
                      <div>
                        <h3 className="text-xs font-bold tracking-wide flex items-center gap-1.5">
                          <Bell className="w-3.5 h-3.5 text-[#F3A847]" />
                          <span>Live Operations Alerts</span>
                        </h3>
                        <p className="text-[10px] text-gray-300 mt-0.5">
                          New orders, packing queue &amp; stock notices
                        </p>
                      </div>
                      {visibleNotifications.length > 0 && (
                        <button
                          onClick={() => {
                            const next: Record<string, boolean> = {};
                            visibleNotifications.forEach((n) => {
                              next[n.id] = true;
                            });
                            setDismissedIds((prev) => ({ ...prev, ...next }));
                          }}
                          className="text-[10px] text-[#F3A847] hover:underline font-semibold"
                        >
                          Clear all
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-[#E8E8E4]">
                      {visibleNotifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-gray-500">
                          <p className="font-semibold text-[#1A1A2E] mb-1">All caught up!</p>
                          <p>No pending orders or low-stock alerts right now.</p>
                        </div>
                      ) : (
                        visibleNotifications.map((notif) => (
                          <Link
                            key={notif.id}
                            href={notif.href}
                            onClick={() => setNotifOpen(false)}
                            className="block p-3.5 hover:bg-[#FAFAF8] transition"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span
                                className={`text-xs font-bold ${
                                  notif.type === 'new_order'
                                    ? 'text-emerald-700'
                                    : notif.type === 'low_stock'
                                      ? 'text-rose-600'
                                      : 'text-[#1A1A2E]'
                                }`}
                              >
                                {notif.type === 'new_order'
                                  ? '🛍️ '
                                  : notif.type === 'packed_order'
                                    ? '📦 '
                                    : '⚠️ '}
                                {notif.title}
                              </span>
                              <span className="text-[10px] text-gray-400 shrink-0">
                                {new Date(notif.timestamp).toLocaleTimeString('en-IN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                              {notif.message}
                            </p>
                          </Link>
                        ))
                      )}
                    </div>

                    <div className="px-4 py-2.5 bg-[#FAFAF8] border-t border-[#E8E8E4] flex justify-between items-center text-[11px]">
                      <Link
                        href="/orders"
                        onClick={() => setNotifOpen(false)}
                        className="font-bold text-[#1A1A2E] hover:underline"
                      >
                        View All Orders →
                      </Link>
                      <button
                        onClick={() => setNotifOpen(false)}
                        className="text-gray-500 hover:text-black"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 sm:px-3 py-1.5 bg-[#FAFAF8] border border-[#E8E8E4] hover:border-black rounded-lg text-xs font-semibold text-[#1A1A1A] transition inline-flex items-center gap-1.5 shadow-xs shrink-0"
            >
              <span className="hidden xs:inline">Customer Storefront</span>
              <span className="xs:hidden">Storefront</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </a>
          </div>
        </header>

        {/* Page Content Viewport */}
        <main className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1 w-full max-w-full overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
