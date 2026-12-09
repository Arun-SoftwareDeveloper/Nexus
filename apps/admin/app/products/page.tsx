'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Download,
  Trash2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Edit,
  ArrowUpDown,
  Archive,
  Layers,
  Sparkles,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface ProductItem {
  _id: string;
  title: string;
  slug: string;
  category: string;
  brand: string;
  basePrice: number;
  discountPrice?: number;
  stock: number;
  status: 'active' | 'draft' | 'archived';
  approvalStatus: 'approved' | 'pending' | 'rejected';
  sku: string;
  variantsCount?: number;
  totalSold?: number;
  images: { url: string; altText?: string }[];
  createdAt?: string;
  updatedAt?: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);

  // Administrative KPI Summaries
  const [kpis, setKpis] = useState({
    totalProducts: 0,
    activeProducts: 0,
    lowStockProducts: 0,
    outOfStockProducts: 0,
  });

  // Filter States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [approvalFilter, setApprovalFilter] = useState('all');
  const [inventoryFilter, setInventoryFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [sort, setSort] = useState('newest');

  // Multi-Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [syncingOpenSource, setSyncingOpenSource] = useState(false);

  const handleSyncOpenSource30k = async () => {
    setSyncingOpenSource(true);
    setToastMessage('Clearing old mismatched items & importing 30,000 verified open-source products...');
    try {
      const res = await fetch('/api/admin/catalogue/import-opensource', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetCount: 30000, clearExisting: true }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setToastMessage(
          `✓ Loaded ${json.data.totalInserted.toLocaleString('en-IN')} indexed products from ${json.data.sourceTemplatesFetched} verified open-source templates in ${(json.data.durationMs / 1000).toFixed(1)}s!`
        );
        fetchProducts();
      } else {
        setToastMessage(`Error: ${json.error || 'Import failed'}`);
      }
    } catch (err: any) {
      setToastMessage(`Error: ${err.message || 'Network error during import'}`);
    } finally {
      setSyncingOpenSource(false);
    }
  };

  // Categories & Brands for Dropdowns
  const [categoriesList, setCategoriesList] = useState<any[]>([]);

  // Fetch Categories
  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.facets?.categories) {
          setCategoriesList(data.facets.categories);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch Products from Admin API
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set('page', page.toString());
      params.set('limit', limit.toString());
      if (search.trim()) params.set('q', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (approvalFilter !== 'all') params.set('approvalStatus', approvalFilter);
      if (inventoryFilter !== 'all') params.set('inventoryLevel', inventoryFilter);
      if (categoryFilter !== 'ALL') params.set('category', categoryFilter);
      if (brandFilter !== 'ALL') params.set('brand', brandFilter);
      if (sort) params.set('sort', sort);

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();

      if (data.success && data.data) {
        setProducts(data.data);
        setTotal(data.meta?.total || data.data.length);
        setTotalPages(data.meta?.totalPages || 1);
        if (data.kpis) setKpis(data.kpis);
      }
    } catch (err) {
      console.error('Failed to load admin products:', err);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, statusFilter, approvalFilter, inventoryFilter, categoryFilter, brandFilter, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Bulk Selection Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(products.map((p) => p._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk Operations
  const handleBulkAction = async (
    action: 'activate' | 'archive' | 'approve' | 'reject' | 'adjust_stock',
    extraData?: any
  ) => {
    if (selectedIds.length === 0) return;
    try {
      setBulkActionLoading(true);
      const res = await fetch('/api/admin/products/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productIds: selectedIds,
          action,
          data: extraData,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage(`Bulk ${action} applied to ${selectedIds.length} products.`);
        setTimeout(() => setToastMessage(null), 3000);
        setSelectedIds([]);
        fetchProducts();
      } else {
        alert(data.error || 'Bulk operation failed.');
      }
    } catch (err: any) {
      alert(err.message || 'Error executing bulk action.');
    } finally {
      setBulkActionLoading(false);
    }
  };

  // Export Filtered Products to CSV
  const handleExportCsv = () => {
    const headers = ['ID', 'Title', 'SKU', 'Brand', 'Category', 'Price (INR)', 'Stock', 'Status', 'Approval'];
    const rows = products.map((p) => [
      p._id,
      `"${p.title.replace(/"/g, '""')}"`,
      p.sku,
      p.brand,
      p.category,
      p.basePrice,
      p.stock,
      p.status,
      p.approvalStatus,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nexus_products_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AdminShell
      title="Product Catalogue & Inventory Intelligence"
      subtitle="Faceted filtering, SKU matrix, approval workflows, and bulk operations."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleSyncOpenSource30k}
            disabled={syncingOpenSource}
            className="px-3.5 py-2 bg-[#E8C547] hover:bg-[#d9b538] text-[#1A1A2E] rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-xs transition disabled:opacity-60"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${syncingOpenSource ? 'animate-spin' : ''}`} />
            <span>{syncingOpenSource ? 'Syncing 30k...' : 'Sync 30k Open-Source Catalogue'}</span>
          </button>
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 bg-white hover:bg-gray-50 border border-[#E8E8E4] text-gray-700 rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-2xs transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <Link
            href="/products/new"
            className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </Link>
        </div>
      }
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
            Total Catalog
          </span>
          <div className="text-2xl font-black text-gray-900">{kpis.totalProducts.toLocaleString()}</div>
          <span className="text-[10px] text-gray-400">Total SKUs in database</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block mb-1">
            Active Online
          </span>
          <div className="text-2xl font-black text-emerald-700">{kpis.activeProducts.toLocaleString()}</div>
          <span className="text-[10px] text-emerald-600 font-medium">Published & deliverable</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block mb-1">
            Low Stock Alerts
          </span>
          <div className="text-2xl font-black text-amber-700">{kpis.lowStockProducts.toLocaleString()}</div>
          <span className="text-[10px] text-amber-600 font-medium">≤ 5 units remaining</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block mb-1">
            Out of Stock
          </span>
          <div className="text-2xl font-black text-rose-700">{kpis.outOfStockProducts.toLocaleString()}</div>
          <span className="text-[10px] text-rose-600 font-medium">Immediate restock required</span>
        </div>
      </div>

      {/* Multi-Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] shadow-sm mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title, SKU, brand..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black transition"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-[#FAFAF8] border border-[#E8E8E4] px-3 py-2 rounded-xl focus:outline-none focus:border-black font-medium"
            >
              <option value="all">Status: All</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            {/* Approval Filter */}
            <select
              value={approvalFilter}
              onChange={(e) => {
                setApprovalFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-[#FAFAF8] border border-[#E8E8E4] px-3 py-2 rounded-xl focus:outline-none focus:border-black font-medium"
            >
              <option value="all">Approval: All</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending Approval</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Inventory Level Filter */}
            <select
              value={inventoryFilter}
              onChange={(e) => {
                setInventoryFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-[#FAFAF8] border border-[#E8E8E4] px-3 py-2 rounded-xl focus:outline-none focus:border-black font-medium"
            >
              <option value="all">Inventory: All</option>
              <option value="in-stock">In Stock (&gt; 5)</option>
              <option value="low-stock">Low Stock (≤ 5)</option>
              <option value="out-of-stock">Out of Stock (= 0)</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-[#FAFAF8] border border-[#E8E8E4] px-3 py-2 rounded-xl focus:outline-none focus:border-black font-medium"
            >
              <option value="ALL">Category: All</option>
              <option value="Men's Clothing">Men's Clothing</option>
              <option value="Women's Clothing">Women's Clothing</option>
              <option value="Accessories">Accessories</option>
            </select>

            {/* Admin Sorting */}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="text-xs bg-[#FAFAF8] border border-[#E8E8E4] px-3 py-2 rounded-xl focus:outline-none focus:border-black font-semibold text-[#1A1A2E]"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="stock_desc">Highest Stock</option>
              <option value="stock_asc">Lowest Stock</option>
              <option value="sales_desc">Best Selling</option>
              <option value="price_desc">Highest Price</option>
              <option value="price_asc">Lowest Price</option>
              <option value="rating_desc">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Controls Bar (Visible when items selected) */}
        {selectedIds.length > 0 && (
          <div className="pt-3 border-t border-[#E8E8E4] flex flex-wrap items-center justify-between gap-3 bg-amber-50/60 p-3 rounded-xl border border-amber-200">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 bg-[#1A1A2E] text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                {selectedIds.length}
              </span>
              <span className="text-xs font-bold text-gray-800">
                Products selected for batch operations
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleBulkAction('approve')}
                disabled={bulkActionLoading}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition"
              >
                Approve
              </button>

              <button
                onClick={() => handleBulkAction('activate')}
                disabled={bulkActionLoading}
                className="px-3 py-1.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-lg shadow-2xs transition"
              >
                Publish Online
              </button>

              <button
                onClick={() => handleBulkAction('adjust_stock', { stockDelta: 10 })}
                disabled={bulkActionLoading}
                className="px-3 py-1.5 bg-white border border-[#E8E8E4] text-gray-800 hover:bg-gray-50 text-xs font-semibold rounded-lg shadow-2xs transition"
              >
                +10 Stock
              </button>

              <button
                onClick={() => handleBulkAction('archive')}
                disabled={bulkActionLoading}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition"
              >
                Archive
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="text-xs text-gray-500 hover:text-black underline ml-2"
              >
                Deselect
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === products.length && products.length > 0}
                    onChange={handleSelectAll}
                    className="w-3.5 h-3.5 rounded border-gray-300 text-[#1A1A2E] focus:ring-black cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">SKU / Brand</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price (INR)</th>
                <th className="py-3.5 px-4">Stock</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Approval</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={9} className="py-4 px-6">
                      <div className="h-6 bg-gray-100 rounded" />
                    </td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-gray-400">
                    No products matched the current filter criteria.
                  </td>
                </tr>
              ) : (
                products.map((prod) => {
                  const isChecked = selectedIds.includes(prod._id);
                  return (
                    <tr
                      key={prod._id}
                      className={`hover:bg-gray-50/80 transition ${
                        isChecked ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      <td className="py-4 px-4">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSelect(prod._id)}
                          className="w-3.5 h-3.5 rounded border-gray-300 text-[#1A1A2E] focus:ring-black cursor-pointer"
                        />
                      </td>
                      <td className="py-4 px-4 flex items-center gap-3">
                        <img
                          src={
                            prod.images?.[0]?.url ||
                            'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=200'
                          }
                          alt={prod.title}
                          className="w-12 h-14 object-cover rounded-lg border border-[#E8E8E4] shrink-0"
                        />
                        <div>
                          <div className="font-semibold text-[#1A1A2E]">{prod.title}</div>
                          <a
                            href={`http://localhost:3000/products/${prod.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] text-gray-400 hover:text-black inline-flex items-center gap-1 mt-0.5"
                          >
                            <span>Live Preview</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="font-mono font-semibold text-gray-700">{prod.sku}</div>
                        <div className="text-[10px] text-gray-400 uppercase tracking-wider">{prod.brand}</div>
                      </td>
                      <td className="py-4 px-4 text-gray-700">{prod.category}</td>
                      <td className="py-4 px-4 font-bold text-[#1A1A2E]">
                        ₹{prod.basePrice.toLocaleString('en-IN')}
                        {prod.discountPrice && (
                          <span className="block text-[10px] text-gray-400 line-through">
                            ₹{prod.discountPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        {prod.stock === 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
                            Out of Stock
                          </span>
                        ) : prod.stock < 5 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Low: {prod.stock} left
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {prod.stock} in stock
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            prod.status === 'active'
                              ? 'bg-emerald-50 text-[#2D7A5F]'
                              : prod.status === 'draft'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {prod.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            prod.approvalStatus === 'approved'
                              ? 'bg-blue-50 text-blue-700'
                              : prod.approvalStatus === 'pending'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {prod.approvalStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-1.5">
                        <button
                          onClick={() => alert(`Edit Product SKU: ${prod.sku}`)}
                          className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg transition"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Admin Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-[#E8E8E4] flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} products
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 border border-[#E8E8E4] rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="font-bold">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 border border-[#E8E8E4] rounded-lg disabled:opacity-40 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
