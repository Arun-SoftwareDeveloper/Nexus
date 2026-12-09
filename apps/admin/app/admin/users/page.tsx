'use client';

import React, { useState, useEffect } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { PlatformWalkthroughVideo } from '@/components/PlatformWalkthroughVideo';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  CheckCircle,
  Copy,
  Users,
  ShieldAlert,
  Building2,
  Package,
} from 'lucide-react';

export default function AdminUsersManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('admin');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchUsers = () => {
    setLoading(true);
    fetch('/api/admin/users')
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setUsers(res.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, firstName, lastName, role }),
      });
      const data = await res.json();
      if (data.success) {
        setShowModal(false);
        setFormError(null);
        setEmail('');
        setPassword('');
        setFirstName('');
        setLastName('');
        fetchUsers();
      } else {
        setFormError(data.error || 'Failed to create admin.');
      }
    } catch (err: any) {
      setFormError(err.message || 'Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyCredentials = (cred: string, key: string) => {
    navigator.clipboard.writeText(cred);
    setCopiedAccount(key);
    setTimeout(() => setCopiedAccount(null), 2000);
  };

  return (
    <AdminShell
      title="Access Control & Administrative Roles Registry"
      subtitle="Role-based access governance (RBAC), multi-administrator provisioning, audit segregation, and preconfigured test credentials."
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="px-3.5 py-2 bg-[#1A1A2E] hover:bg-[#2A2A42] text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 transition"
        >
          <UserPlus className="w-4 h-4 text-[#E8C547]" />
          <span>Provision Administrator</span>
        </button>
      }
    >
      {/* 1. Captured Video Walkthrough Studio */}
      <PlatformWalkthroughVideo />

      {/* 2. Preconfigured Demo Accounts Callout Banner */}
      <div className="bg-gradient-to-r from-[#1A1A2E] via-[#24243E] to-[#1A1A2E] text-white p-6 rounded-2xl shadow-sm border border-[#33334D] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Preconfigured Active Demo Credentials</h3>
              <p className="text-[11px] text-gray-300">
                Immediately available for end-to-end evaluation across Storefront, Nexus Platform, and Brand Seller Central.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold rounded-full">
            100% Active in Database
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {/* 1. Customer Demo */}
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Customer Persona</span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">Storefront :3000</span>
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-white">customer@demo.com</div>
              <div className="font-mono text-xs text-gray-300 mt-0.5">Password: Customer@123</div>
              <p className="text-[11px] text-gray-400 mt-2">
                Preloaded orders, Indiranagar address, active wishlist, Amazon-style filters & AI Fit Studio.
              </p>
            </div>
            <button
              onClick={() => copyCredentials('customer@demo.com | Customer@123', 'customer')}
              className="mt-3 text-[11px] font-bold text-[#E8C547] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedAccount === 'customer' ? 'Copied!' : 'Copy Credentials'}</span>
            </button>
          </div>

          {/* 2. Super Admin Demo (Platform Owner) */}
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Nexus Platform Owner</span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">Nexus Super Admin</span>
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-white">superadmin@demo.com</div>
              <div className="font-mono text-xs text-gray-300 mt-0.5">Password: SuperAdmin@123</div>
              <p className="text-[11px] text-gray-400 mt-2">
                Unrestricted platform privileges, multi-tenant onboarding, subscriptions & marketplace approval gates.
              </p>
            </div>
            <button
              onClick={() => copyCredentials('superadmin@demo.com | SuperAdmin@123', 'superadmin')}
              className="mt-3 text-[11px] font-bold text-[#E8C547] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedAccount === 'superadmin' ? 'Copied!' : 'Copy Credentials'}</span>
            </button>
          </div>

          {/* 3. Trends Tenant Owner */}
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Trends Brand Tenant</span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">Tenant Owner</span>
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-white">trends.owner@demo.com</div>
              <div className="font-mono text-xs text-gray-300 mt-0.5">Password: Trends@123</div>
              <p className="text-[11px] text-gray-400 mt-2">
                Trends Seller Central with custom Navy/Orange branding, Trends products, orders & stock control.
              </p>
            </div>
            <button
              onClick={() => copyCredentials('trends.owner@demo.com | Trends@123', 'trends_owner')}
              className="mt-3 text-[11px] font-bold text-[#E8C547] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedAccount === 'trends_owner' ? 'Copied!' : 'Copy Credentials'}</span>
            </button>
          </div>

          {/* 4. Trends Product Manager */}
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Trends Staff</span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">Product Manager</span>
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-white">trends.product@demo.com</div>
              <div className="font-mono text-xs text-gray-300 mt-0.5">Password: Trends@123</div>
              <p className="text-[11px] text-gray-400 mt-2">
                Scoped to Trends catalog only. Dynamic RBAC automatically hides financial & settings modules.
              </p>
            </div>
            <button
              onClick={() => copyCredentials('trends.product@demo.com | Trends@123', 'trends_prod')}
              className="mt-3 text-[11px] font-bold text-[#E8C547] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedAccount === 'trends_prod' ? 'Copied!' : 'Copy Credentials'}</span>
            </button>
          </div>

          {/* 5. Fashion Store Tenant Owner */}
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Fashion Store Tenant</span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">Designer Studio</span>
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-white">fashion.owner@demo.com</div>
              <div className="font-mono text-xs text-gray-300 mt-0.5">Password: Fashion@123</div>
              <p className="text-[11px] text-gray-400 mt-2">
                Isolated luxury boutique workspace with hand-draped silk dresses and independent catalog.
              </p>
            </div>
            <button
              onClick={() => copyCredentials('fashion.owner@demo.com | Fashion@123', 'fashion_owner')}
              className="mt-3 text-[11px] font-bold text-[#E8C547] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedAccount === 'fashion_owner' ? 'Copied!' : 'Copy Credentials'}</span>
            </button>
          </div>

          {/* 6. Nexus Operations Admin */}
          <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">Nexus Operations</span>
                <span className="text-[10px] font-mono bg-white/10 px-1.5 py-0.5 rounded">Admin :3001</span>
              </div>
              <div className="mt-2 font-mono text-xs font-bold text-white">admin@demo.com</div>
              <div className="font-mono text-xs text-gray-300 mt-0.5">Password: Admin@123</div>
              <p className="text-[11px] text-gray-400 mt-2">
                Full catalog, inventory, order processing, refunds, coupon management, and business intelligence.
              </p>
            </div>
            <button
              onClick={() => copyCredentials('admin@demo.com | Admin@123', 'admin')}
              className="mt-3 text-[11px] font-bold text-[#E8C547] hover:underline flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>{copiedAccount === 'admin' ? 'Copied!' : 'Copy Credentials'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Admin Users Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
          <div>
            <h3 className="font-bold text-sm text-[#1A1A2E]">Active Administrative Operators</h3>
            <p className="text-[11px] text-gray-400 mt-0.5">Verified credentials authorized to access the portal</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3 px-6">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Assigned Role</th>
                <th className="py-3 px-6">Granted Permissions</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-6 text-right">Provisioned Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {users.map((u: any, idx: number) => {
                const roleBadge =
                  u.role === 'superadmin'
                    ? 'bg-purple-100 text-purple-800'
                    : u.role === 'admin'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800';

                return (
                  <tr key={idx} className="hover:bg-gray-50/80 transition">
                    <td className="py-4 px-6 font-bold text-[#1A1A2E]">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="py-4 px-4 font-mono text-gray-700">{u.email}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${roleBadge}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1 max-w-md">
                        {(u.permissions || []).slice(0, 5).map((perm: string, pIdx: number) => (
                          <span key={pIdx} className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-[9px] font-mono rounded">
                            {perm}
                          </span>
                        ))}
                        {(u.permissions || []).length > 5 && (
                          <span className="text-[10px] text-gray-400 font-semibold self-center">
                            +{u.permissions.length - 5} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-emerald-100 text-emerald-800 uppercase">
                        {u.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right text-gray-500 text-[11px]">
                      {new Date(u.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <h3 className="text-base font-bold text-[#1A1A2E]">Provision Administrative Operator</h3>
            <p className="text-xs text-gray-500 mt-1">Configure email, credentials, and access privilege tier.</p>

            {formError && (
              <div className="mt-3 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-1.5 font-medium">
                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full text-xs px-3 py-2 border rounded-xl border-gray-200 focus:outline-none focus:border-[#1A1A2E]"
                    placeholder="Aditi"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full text-xs px-3 py-2 border rounded-xl border-gray-200 focus:outline-none focus:border-[#1A1A2E]"
                    placeholder="Nair"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-600 block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs px-3 py-2 border rounded-xl border-gray-200 focus:outline-none focus:border-[#1A1A2E]"
                  placeholder="admin.ops@nexus.internal"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-600 block mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs px-3 py-2 border rounded-xl border-gray-200 focus:outline-none focus:border-[#1A1A2E]"
                  placeholder="••••••••••••"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-gray-600 block mb-1">Privilege Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full text-xs px-3 py-2 border rounded-xl border-gray-200 focus:outline-none focus:border-[#1A1A2E]"
                >
                  <option value="admin">Admin (Operational, Products, Orders, Reports)</option>
                  <option value="superadmin">Super Admin (Unrestricted Platform Rights)</option>
                  <option value="store_admin">Store Admin (Catalog & Fulfillment)</option>
                  <option value="finance_manager">Finance Manager (Reconciliation & Tax)</option>
                </select>
              </div>

              <div className="mt-5 pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-[#1A1A2E] text-white text-xs font-bold rounded-xl shadow hover:bg-[#2A2A42]"
                >
                  {submitting ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
