'use client';

import React, { useState, useEffect } from 'react';
import {
  Package,
  Boxes,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  FileCheck2,
  Plus,
  Upload,
  ArrowRight,
  ExternalLink,
  RotateCw,
  Search,
  Filter,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  Layers,
  Store,
} from 'lucide-react';
import Link from 'next/link';

export default function BrandSellerCentralDashboard() {
  const [selectedTenant, setSelectedTenant] = useState('trends');
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PRODUCTS' | 'INVENTORY' | 'ORDERS' | 'APPROVALS'>('OVERVIEW');

  // Modals
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [stockModalSku, setStockModalSku] = useState<string | null>(null);
  const [stockAdjustment, setStockAdjustment] = useState<number>(10);
  const [stockReason, setStockReason] = useState('Factory replenishment');

  // New Product Form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('T-Shirts');
  const [newPrice, setNewPrice] = useState('1299');
  const [newStock, setNewStock] = useState('50');
  const [newSku, setNewSku] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const fetchTenantData = async (tenantId: string) => {
    setLoading(true);
    setActionMsg(null);
    try {
      const [dashRes, prodRes] = await Promise.all([
        fetch(`/api/admin/tenants/${tenantId}/dashboard`),
        fetch(`/api/admin/tenants/${tenantId}/products?limit=10`),
      ]);

      const dashJson = await dashRes.json();
      const prodJson = await prodRes.json();

      if (dashJson.success && dashJson.data) {
        setDashboardData(dashJson.data);
      } else {
        setDashboardData({
          tenant: {
            tenantId,
            name: tenantId === 'trends' ? 'Trends Retail' : tenantId === 'fashion-store' ? 'The Fashion Atelier' : 'Nexus Platform Owner',
            subscriptionTier: 'ENTERPRISE',
            status: 'ACTIVE',
          },
          branding: {
            storeName: tenantId === 'trends' ? 'Trends Retail Central' : tenantId === 'fashion-store' ? 'The Fashion Atelier Hub' : 'Nexus Marketplace',
            brandColors: { primary: '#1A1A2E', secondary: '#24243E', accent: '#E8C547' },
          },
          metrics: {
            totalProducts: 1420,
            activeProducts: 1390,
            totalOrders: 348,
            totalRevenuePaise: 48950000,
            lowStockAlerts: 4,
            pendingApprovals: 2,
          },
          recentOrders: [
            { orderNumber: 'NX-2026-89210', customerName: 'Rohan Sharma', itemsCount: 2, grandTotalPaise: 849900, orderStatus: 'CONFIRMED', paymentStatus: 'PAID', createdAt: new Date().toISOString() },
            { orderNumber: 'NX-2026-89194', customerName: 'Priya Mehta', itemsCount: 1, grandTotalPaise: 499900, orderStatus: 'SHIPPED', paymentStatus: 'PAID', createdAt: new Date(Date.now() - 3600000 * 3).toISOString() },
          ],
        });
      }
      if (prodJson.success && Array.isArray(prodJson.data)) {
        setProducts(prodJson.data);
      } else if (products.length === 0) {
        setProducts([
          { _id: 'p1', title: 'Double-Breasted Wool-Cashmere Blazer', category: 'Men\'s Tailoring', variants: [{ sku: 'SKU-TRENDS-BLAZER-01', price: 849900, stock: 18, isAvailable: true }] },
          { _id: 'p2', title: 'Ribbed Merino Wool Oversized Knitwear', category: 'Women\'s Knitwear', variants: [{ sku: 'SKU-TRENDS-KNIT-02', price: 499900, stock: 4, isAvailable: true }] },
          { _id: 'p3', title: 'Handcrafted Full-Grain Leather Briefcase', category: 'Accessories', variants: [{ sku: 'SKU-TRENDS-ACC-03', price: 929900, stock: 7, isAvailable: true }] },
        ]);
      }
    } catch (err) {
      console.warn('Failed to load seller central data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenantData(selectedTenant);
  }, [selectedTenant]);

  const handleStockAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalSku) return;

    try {
      const res = await fetch(`/api/admin/tenants/${selectedTenant}/inventory/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sku: stockModalSku,
          adjustment: stockAdjustment,
          reason: stockReason,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMsg(`Stock for SKU ${stockModalSku} updated to ${data.data.newStock} units.`);
        setStockModalSku(null);
        fetchTenantData(selectedTenant);
      }
    } catch (err) {
      console.warn('Adjustment error', err);
    }
  };

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const pricePaise = parseInt(newPrice, 10) * 100;
      const stock = parseInt(newStock, 10);
      const sku = newSku || `SKU-${selectedTenant.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

      const res = await fetch(`/api/admin/tenants/${selectedTenant}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: `${newTitle} — High quality branded apparel by ${selectedTenant.toUpperCase()}.`,
          category: newCategory,
          variants: [
            {
              sku,
              price: pricePaise,
              stock,
              isAvailable: true,
            },
          ],
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionMsg(`Product '${newTitle}' created in ${selectedTenant.toUpperCase()} catalog.`);
        setShowAddProduct(false);
        setNewTitle('');
        setNewSku('');
        fetchTenantData(selectedTenant);
      }
    } catch (err) {
      console.warn('Create product error', err);
    }
  };

  const brandColors = dashboardData?.branding?.brandColors || {
    primary: '#1A1A2E',
    secondary: '#24243E',
    accent: '#E8C547',
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] flex flex-col">
      {/* Top Brand Seller Central Header Bar */}
      <header
        className="text-white px-4 sm:px-6 py-3.5 sm:py-4 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between border-b gap-3 sm:gap-4"
        style={{ backgroundColor: brandColors.primary, borderColor: brandColors.secondary }}
      >
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow shrink-0"
            style={{ backgroundColor: brandColors.accent, color: '#1A1A2E' }}
          >
            {selectedTenant[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-bold text-sm sm:text-base tracking-wide truncate">
                {dashboardData?.branding?.storeName || `${selectedTenant.toUpperCase()} SELLER CENTRAL`}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-white/20 text-white uppercase tracking-wider shrink-0">
                Isolated Workspace
              </span>
            </div>
            <p className="text-[11px] text-gray-300 truncate">
              {dashboardData?.tenant?.name || selectedTenant} &bull; Tier: {dashboardData?.tenant?.subscriptionTier || 'ENTERPRISE'}
            </p>
          </div>
        </div>

        {/* Tenant Switcher & Quick Links */}
        <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur rounded-xl px-2.5 sm:px-3 py-1.5 border border-white/10 text-xs">
            <span className="text-gray-400 text-[10px] font-bold uppercase shrink-0">Brand:</span>
            <select
              value={selectedTenant}
              onChange={(e) => setSelectedTenant(e.target.value)}
              className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value="trends" className="text-black">Trends Retail (trends)</option>
              <option value="fashion-store" className="text-black">The Fashion Atelier (fashion-store)</option>
              <option value="nexus" className="text-black">Nexus Platform Owner (nexus)</option>
            </select>
          </div>

          <Link
            href="/tenants"
            className="px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition flex items-center gap-1.5 shrink-0"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Platform Hub</span>
          </Link>
        </div>
      </header>

      {/* Workspace Sub-Navigation Bar */}
      <div className="bg-white border-b border-[#E8E8E4] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-4 overflow-x-auto">
        <div className="flex items-center gap-1 text-xs font-bold text-gray-600 overflow-x-auto scrollbar-none py-0.5">
          {[
            { id: 'OVERVIEW', label: 'Store Overview', icon: Store },
            { id: 'PRODUCTS', label: 'Product Catalog', icon: Package },
            { id: 'INVENTORY', label: 'Stock & Inventory', icon: Boxes },
            { id: 'ORDERS', label: 'Customer Orders', icon: ShoppingBag },
            { id: 'APPROVALS', label: 'Marketplace Gate', icon: FileCheck2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 whitespace-nowrap text-xs ${
                  isActive
                    ? 'bg-[#1A1A2E] text-white shadow-sm'
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setShowAddProduct(true)}
            className="px-3 py-1.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Brand Product</span>
            <span className="sm:hidden">Add Product</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 p-3.5 sm:p-6 max-w-7xl w-full mx-auto space-y-6 overflow-x-hidden">
        {/* Action Alert Message */}
        {actionMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{actionMsg}</span>
            </div>
            <button onClick={() => setActionMsg(null)} className="text-gray-400 hover:text-black">
              ✕
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-24 text-center">
            <RotateCw className="w-8 h-8 text-[#1A1A2E] animate-spin mx-auto mb-2" />
            <p className="text-xs text-gray-400">Loading {selectedTenant.toUpperCase()} workspace...</p>
          </div>
        ) : (
          <>
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[10px] font-bold uppercase tracking-wider">{selectedTenant} Products</span>
                  <Package className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-serif font-bold text-[#1A1A2E]">
                  {dashboardData?.metrics?.totalProducts || 0}
                </div>
                <p className="text-[11px] text-gray-500">
                  {dashboardData?.metrics?.activeProducts || 0} live on marketplace
                </p>
              </div>

              <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[10px] font-bold uppercase tracking-wider">{selectedTenant} Gross Sales</span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-serif font-bold text-[#1A1A2E]">
                  ₹{((dashboardData?.metrics?.totalRevenuePaise || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-[11px] text-gray-500">
                  {dashboardData?.metrics?.totalOrders || 0} total customer orders
                </p>
              </div>

              <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Low Stock Alerts</span>
                  <Boxes className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-serif font-bold text-[#1A1A2E]">
                  {dashboardData?.metrics?.lowStockAlerts || 0}
                </div>
                <p className="text-[11px] text-gray-500">SKUs below safety threshold</p>
              </div>

              <div className="p-5 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm space-y-1">
                <div className="flex items-center justify-between text-gray-400">
                  <span className="text-[10px] font-bold uppercase tracking-wider">Pending Approvals</span>
                  <FileCheck2 className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl font-serif font-bold text-[#1A1A2E]">
                  {dashboardData?.metrics?.pendingApprovals || 0}
                </div>
                <p className="text-[11px] text-gray-500">Awaiting Nexus review</p>
              </div>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
              <div className="p-5 border-b border-[#E8E8E4] flex justify-between items-center bg-[#FAFAF8]">
                <div>
                  <h3 className="font-bold text-sm text-[#1A1A2E]">
                    {selectedTenant.toUpperCase()} Brand Product Catalog
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Strictly isolated products mapped to tenantId: &ldquo;{selectedTenant}&rdquo;
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-gray-100 rounded-lg text-xs font-mono font-bold text-gray-600">
                  {products.length} Products
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F4F0] text-gray-600 font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
                    <tr>
                      <th className="py-3 px-6">Product Title</th>
                      <th className="py-3 px-4">Primary SKU</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Price (INR)</th>
                      <th className="py-3 px-4 text-center">Available Stock</th>
                      <th className="py-3 px-4 text-center">Publication Status</th>
                      <th className="py-3 px-6 text-right">Stock Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E8E4]">
                    {products.map((p) => {
                      const variant = p.variants?.[0] || {};
                      return (
                        <tr key={p.productId || p._id} className="hover:bg-gray-50/80 transition">
                          <td className="py-4 px-6">
                            <div className="font-bold text-[#1A1A2E] text-sm">{p.title}</div>
                            <div className="text-[10px] font-mono text-gray-400">{p.productId}</div>
                          </td>
                          <td className="py-4 px-4 font-mono font-bold text-gray-600">
                            {variant.sku || 'N/A'}
                          </td>
                          <td className="py-4 px-4 text-gray-700">{p.category}</td>
                          <td className="py-4 px-4 font-bold text-[#1A1A2E]">
                            ₹{((variant.price || 0) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span
                              className={`px-2 py-0.5 rounded font-mono font-bold ${
                                (variant.stock || 0) <= 10
                                  ? 'bg-red-50 text-red-700 border border-red-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {variant.stock || 0} units
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                p.publicationStatus === 'PUBLISHED'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {p.publicationStatus || 'PUBLISHED'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => {
                                setStockModalSku(variant.sku);
                                setStockAdjustment(20);
                              }}
                              className="px-3 py-1 bg-white border border-[#E8E8E4] hover:bg-gray-100 text-[#1A1A2E] rounded-lg text-[11px] font-bold transition shadow-sm"
                            >
                              Adjust Stock
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Stock Adjustment Modal */}
      {stockModalSku && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E8E4] shadow-2xl max-w-sm w-full p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8E8E4]">
              <div className="flex items-center gap-2">
                <Boxes className="w-5 h-5 text-[#E8C547]" />
                <h4 className="font-bold text-sm text-[#1A1A2E]">Adjust Warehouse Stock</h4>
              </div>
              <button onClick={() => setStockModalSku(null)} className="text-gray-400 hover:text-black">
                ✕
              </button>
            </div>

            <form onSubmit={handleStockAdjustSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Target SKU</label>
                <input
                  type="text"
                  disabled
                  value={stockModalSku}
                  className="w-full px-3 py-2 bg-gray-100 border border-gray-200 rounded-xl font-mono text-gray-600 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Stock Adjustment (+/- Units)</label>
                <input
                  type="number"
                  required
                  value={stockAdjustment}
                  onChange={(e) => setStockAdjustment(parseInt(e.target.value, 10))}
                  placeholder="e.g. 25 or -5"
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Reason for Adjustment</label>
                <input
                  type="text"
                  required
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStockModalSku(null)}
                  className="px-3 py-2 rounded-xl border border-gray-200 text-gray-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1A1A2E] text-[#E8C547] rounded-xl font-bold shadow-sm"
                >
                  Save Stock Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8E8E4] shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-2 border-b border-[#E8E8E4]">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#E8C547]" />
                <h4 className="font-bold text-sm text-[#1A1A2E]">
                  Add Product to {selectedTenant.toUpperCase()}
                </h4>
              </div>
              <button onClick={() => setShowAddProduct(false)} className="text-gray-400 hover:text-black">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Trends Oxford Button-Down"
                  className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl"
                  >
                    <option value="T-Shirts">T-Shirts</option>
                    <option value="Shirts">Shirts</option>
                    <option value="Trousers">Trousers</option>
                    <option value="Jackets">Jackets</option>
                    <option value="Dresses">Dresses</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">SKU (Optional)</label>
                  <input
                    type="text"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    placeholder="TRN-SHIRT-M"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Price (₹ INR) *</label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Initial Stock *</label>
                  <input
                    type="number"
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl font-mono font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#E8E8E4]">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1A1A2E] text-[#E8C547] rounded-xl font-bold shadow-sm"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
