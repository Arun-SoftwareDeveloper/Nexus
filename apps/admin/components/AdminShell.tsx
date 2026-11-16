'use client';

import React from 'react';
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
  ToggleLeft,
  Building2,
  Megaphone,
  GitFork,
  Radio,
  FileClock,
  RotateCcw,
  CreditCard,
  FileSpreadsheet,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Sparkles,
} from 'lucide-react';

interface AdminShellProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/', label: 'Operations Dashboard', icon: LayoutDashboard },
  { href: '/ceo-dashboard', label: 'CEO Command Dashboard', icon: LineChart, badge: 'Phase 19' },
  { href: '/ai-copilot', label: 'AI Command Center', icon: Sparkles, badge: 'Agents' },
  { href: '/approvals', label: 'Approval Workflows', icon: FileCheck2, badge: 'Gate' },
  { href: '/inventory/ai-control', label: 'AI Inventory Control Desk', icon: Boxes, badge: 'AI' },
  { href: '/customers/intelligence', label: 'Customer CRM & CLV Hub', icon: Users, badge: 'AI' },
  { href: '/products/intelligence', label: 'Catalog Quality & Returns', icon: Package, badge: 'AI' },
  { href: '/notifications', label: 'Enterprise Notifications', icon: Bell, badge: 'Live' },
  { href: '/try-on', label: 'AI Virtual Try-On Studio', icon: Sparkles, badge: 'Phase 17' },
  { href: '/analytics/sales', label: 'Sales Velocity & Margin', icon: TrendingUp },
  { href: '/orders', label: 'Orders & Fulfillment', icon: ShoppingCart, badge: 'Active' },
  { href: '/orders/returns', label: 'Reverse Logistics & Returns', icon: RotateCcw },
  { href: '/finance/payments', label: 'Payments Reconciliation', icon: CreditCard },
  { href: '/reports', label: 'Reports Export Center', icon: FileSpreadsheet },
  { href: '/admin/users', label: 'Admin Users & Roles', icon: ShieldCheck, badge: 'Demo' },
  { href: '/marketing', label: 'Marketing Overview', icon: Megaphone, badge: 'Phase 18' },
  { href: '/marketing/campaigns', label: 'Campaign Studio', icon: Radio },
  { href: '/marketing/workflows', label: 'Automation Workflows', icon: GitFork },
  { href: '/marketing/abandoned-carts', label: 'Cart Recovery Engine', icon: RotateCcw },
  { href: '/marketing/segments', label: 'Customer Segments', icon: Users },
  { href: '/marketing/logs', label: 'Delivery Logs & Telemetry', icon: FileClock },
  { href: '/marketing/providers', label: 'Communication Providers', icon: Settings },
  { href: '/products', label: 'Catalog & Products', icon: Package },
  { href: '/inventory', label: 'Inventory & Thresholds', icon: Boxes },
  { href: '/warehouses', label: 'Multi-Warehouse Hubs', icon: Warehouse },
  { href: '/feature-flags', label: 'Dynamic Feature Flags', icon: ToggleLeft },
  { href: '/vendors', label: 'Marketplace Vendors', icon: Building2 },
  { href: '/customers', label: 'Customer Registry', icon: Users },
  { href: '/coupons', label: 'Coupons & Promos', icon: Tag },
  { href: '/finance', label: 'GST & Finance Reports', icon: BadgeIndianRupee },
  { href: '/audit', label: 'Immutable Audit Logs', icon: FileText },
  { href: '/settings', label: 'System Settings', icon: Settings },
];

export function AdminShell({ children, title, subtitle, actions }: AdminShellProps) {
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem('nexus_admin_token');
    window.location.href = '/auth/login';
  };

  return (
    <div className="min-h-screen flex bg-[#F8F9FA] text-[#1A1A1A]">
      {/* Enterprise Navigation Sidebar */}
      <aside className="w-64 bg-[#1A1A2E] text-white flex flex-col justify-between shrink-0 border-r border-[#2A2A42] sticky top-0 h-screen overflow-y-auto">
        <div>
          {/* Logo & Platform Info */}
          <div className="p-6 border-b border-[#2A2A42] flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] font-bold flex items-center justify-center text-sm shadow">
                N
              </div>
              <div>
                <span className="font-bold text-base tracking-wider block">NEXUS OPS</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest block font-mono">v1.0 Production</span>
              </div>
            </Link>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1 text-xs font-semibold">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-[#E8C547] text-[#1A1A2E] font-bold shadow-sm'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge && !isActive && (
                    <span className="ml-auto px-1.5 py-0.5 rounded text-[10px] bg-amber-400/20 text-[#E8C547]">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="p-4 border-t border-[#2A2A42] bg-[#121224] text-[11px] space-y-2">
          <div className="flex items-center justify-between text-gray-400">
            <span>Admin Operator</span>
            <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-[10px] font-bold">
              MFA Active
            </span>
          </div>
          <div className="font-semibold text-white truncate">superadmin@nexus-store.com</div>
          <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono">
            <span>RBAC: SUPERADMIN</span>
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
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-[#E8E8E4] px-8 py-4 flex flex-wrap justify-between items-center sticky top-0 z-20 shadow-sm gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-[#1A1A2E]">{title}</h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-50 text-[#2D7A5F] border border-emerald-200 rounded text-xs font-semibold">
                ● Cluster Healthy
              </span>
            </div>
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-3">
            {actions}
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-1.5 bg-[#FAFAF8] border border-[#E8E8E4] hover:border-black rounded-lg text-xs font-semibold text-[#1A1A1A] transition inline-flex items-center gap-1.5 shadow-sm"
            >
              <span>View Customer Storefront</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        {/* Page Body */}
        <main className="p-8 space-y-8 flex-1">{children}</main>
      </div>
    </div>
  );
}
