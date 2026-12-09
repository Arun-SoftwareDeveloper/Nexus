'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import {
  Building2,
  Plus,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  ShoppingBag,
  DollarSign,
  Package,
  Boxes,
  Users,
  Sparkles,
  Settings,
  Store,
  X,
} from 'lucide-react';
import Link from 'next/link';

export default function PlatformTenantsPage() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form State
  const [tenantId, setTenantId] = useState('');
  const [name, setName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [subscriptionTier, setSubscriptionTier] = useState('GROWTH');
  const [primaryColor, setPrimaryColor] = useState('#0B2545');
  const [accentColor, setAccentColor] = useState('#EE6C4D');

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/tenants');
      const data = await res.json();
      if (data.success) {
        setTenants(data.data);
      }
    } catch (err) {
      console.warn('Failed to fetch tenants', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tenantId,
          name,
          ownerEmail,
          ownerName,
          subscriptionTier,
          brandColors: {
            primary: primaryColor,
            secondary: primaryColor,
            accent: accentColor,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Brand Tenant '${name}' onboarded successfully!`);
        setShowOnboardModal(false);
        setTenantId('');
        setName('');
        setOwnerEmail('');
        setOwnerName('');
        fetchTenants();
      } else {
        setError(data.error || 'Failed to onboard tenant.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredTenants = tenants.filter((t) => {
    const matchesSearch =
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.tenantId.toLowerCase().includes(search.toLowerCase()) ||
      t.ownerEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalProducts = tenants.reduce((acc, t) => acc + (t.productCount || 0), 0);
  const totalOrders = tenants.reduce((acc, t) => acc + (t.orderCount || 0), 0);
  const totalRevenuePaise = tenants.reduce((acc, t) => acc + (t.totalRevenuePaise || 0), 0);

  return (
    <AdminShell
      title="Multi-Tenant Brand Registry & Seller Central Onboarding"
      subtitle="Amazon Seller Central architecture: isolated brand workspaces, custom themes, RBAC, and marketplace publication governance."
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/seller/dashboard"
            className="px-3.5 py-2 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-[#1A1A2E] text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 transition"
          >
            <Store className="w-4 h-4 text-[#E8C547]" />
            <span>Open Seller Central</span>
          </Link>
          <button
            onClick={() => setShowOnboardModal(true)}
            className="px-3.5 py-2 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard Brand Tenant</span>
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="text-gray-400 hover:text-black">
            ✕
          </button>
        </div>
      )}

      {/* KPI Cards Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Active Brand Tenants</span>
            <Building2 className="w-4 h-4 text-[#1A1A2E]" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#1A1A2E]">{tenants.length}</div>
          <p className="text-[11px] text-gray-500">Nexus, Trends, Fashion Store & Retailers</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Brand Products</span>
            <Package className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#1A1A2E]">{totalProducts}</div>
          <p className="text-[11px] text-gray-500">Database-isolated catalog records</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Tenant Orders</span>
            <ShoppingBag className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#1A1A2E]">{totalOrders}</div>
          <p className="text-[11px] text-gray-500">Verified tenant transactions</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Combined Tenant GMV</span>
            <Sparkles className="w-4 h-4 text-[#E8C547]" />
          </div>
          <div className="text-2xl font-serif font-bold text-[#1A1A2E]">
            ₹{(totalRevenuePaise / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-gray-500">Gross revenue across all sellers</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by brand name, tenant ID, or owner..."
            className="w-full pl-10 pr-4 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {['ALL', 'ACTIVE', 'PENDING_APPROVAL', 'SUSPENDED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                statusFilter === st
                  ? 'bg-[#1A1A2E] text-white shadow-sm'
                  : 'bg-[#FAFAF8] text-gray-600 hover:bg-gray-100 border border-[#E8E8E4]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Tenants Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Registered Brand Tenants Directory</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Each tenant operates inside an isolated workspace with tenant-scoped MongoDB models
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-gray-400">
            {filteredTenants.length} Tenants Listed
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <RotateCw className="w-8 h-8 text-[#1A1A2E] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Loading multi-tenant directory...</p>
          </div>
        ) : filteredTenants.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <Building2 className="w-12 h-12 text-gray-300 mx-auto" />
            <h4 className="font-bold text-sm text-gray-700">No Brand Tenants Found</h4>
            <p className="text-xs text-gray-400">Click &ldquo;Onboard Brand Tenant&rdquo; above to provision a new brand workspace.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
                <tr>
                  <th className="py-3 px-6">Brand / Tenant</th>
                  <th className="py-3 px-4">Tenant ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Subscription</th>
                  <th className="py-3 px-4 text-center">Products</th>
                  <th className="py-3 px-4 text-center">Orders</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E4]">
                {filteredTenants.map((t) => (
                  <tr key={t.tenantId} className="hover:bg-gray-50/80 transition">
                    <td className="py-4 px-6">
                      <div className="font-bold text-[#1A1A2E] text-sm">{t.name}</div>
                      <div className="text-[11px] text-gray-400">{t.ownerEmail}</div>
                    </td>
                    <td className="py-4 px-4 font-mono text-[11px] text-gray-600">
                      <span className="px-2 py-0.5 bg-gray-100 rounded border border-gray-200">
                        {t.tenantId}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          t.type === 'PLATFORM_OWNER'
                            ? 'bg-[#E8C547]/20 text-[#1A1A2E] border border-[#E8C547]'
                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                        }`}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-semibold text-gray-700">
                      {t.subscriptionTier || 'GROWTH'}
                    </td>
                    <td className="py-4 px-4 text-center font-mono font-bold text-gray-800">
                      {t.productCount || 0}
                    </td>
                    <td className="py-4 px-4 text-center font-mono font-bold text-gray-800">
                      {t.orderCount || 0}
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          t.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/seller/dashboard?tenant=${t.tenantId}`}
                        className="px-3 py-1.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-[11px] font-bold rounded-lg transition inline-flex items-center gap-1 shadow-sm"
                      >
                        <span>Workspace</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Onboard Tenant Modal */}
      {showOnboardModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E8E4] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 bg-[#1A1A2E] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-[#E8C547]" />
                <h3 className="font-bold text-sm text-white">Onboard New Brand Retailer Tenant</h3>
              </div>
              <button
                onClick={() => setShowOnboardModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOnboardSubmit} className="p-6 space-y-4 text-xs">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Tenant ID (Slug) *</label>
                  <input
                    type="text"
                    required
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    placeholder="e.g. zudio, zara, puma"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E] font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Brand Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Zudio Fashion Store"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Owner Email *</label>
                  <input
                    type="email"
                    required
                    value={ownerEmail}
                    onChange={(e) => setOwnerEmail(e.target.value)}
                    placeholder="retail.director@brand.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Owner Full Name *</label>
                  <input
                    type="text"
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="e.g. Vikram Verma"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Subscription Plan</label>
                  <select
                    value={subscriptionTier}
                    onChange={(e) => setSubscriptionTier(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                  >
                    <option value="STARTER">Starter (₹1,999/mo)</option>
                    <option value="GROWTH">Growth (₹4,999/mo)</option>
                    <option value="ENTERPRISE">Enterprise (₹14,999/mo)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Brand Theme Accent</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border p-0.5"
                    />
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-full px-3.5 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E8E8E4]">
                <button
                  type="button"
                  onClick={() => setShowOnboardModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#E8E8E4] text-gray-600 hover:bg-gray-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] rounded-xl font-bold transition shadow-sm disabled:opacity-50 flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Provisioning Workspace...</span>
                    </>
                  ) : (
                    <span>Complete Onboarding</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
