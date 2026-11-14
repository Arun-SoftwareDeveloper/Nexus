'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Package,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

interface ProductItem {
  _id: string;
  title: string;
  slug: string;
  category: string;
  basePrice: number;
  discountPrice?: number;
  stock: number;
  status: 'active' | 'draft' | 'archived';
  sku: string;
  images: { url: string; altText?: string }[];
}

const SAMPLE_PRODUCTS: ProductItem[] = [
  {
    _id: 'prod_1',
    title: 'Italian Wool Structured Blazer',
    slug: 'italian-wool-structured-blazer',
    category: "Men's Clothing",
    basePrice: 8499,
    discountPrice: 7999,
    stock: 24,
    status: 'active',
    sku: 'NX-BLZ-001',
    images: [{ url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=600' }],
  },
  {
    _id: 'prod_2',
    title: 'Egyptian Cotton Poplin Shirt',
    slug: 'egyptian-cotton-poplin-shirt',
    category: "Men's Clothing",
    basePrice: 2499,
    stock: 45,
    status: 'active',
    sku: 'NX-SHT-002',
    images: [{ url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=600' }],
  },
  {
    _id: 'prod_3',
    title: 'Tailored Silk Blend Slip Dress',
    slug: 'tailored-silk-blend-slip-dress',
    category: "Women's Clothing",
    basePrice: 6299,
    discountPrice: 5499,
    stock: 12,
    status: 'active',
    sku: 'NX-DRS-003',
    images: [{ url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=600' }],
  },
  {
    _id: 'prod_4',
    title: 'Handcrafted Full-Grain Leather Briefcase',
    slug: 'handcrafted-full-grain-leather-briefcase',
    category: 'Accessories',
    basePrice: 11999,
    stock: 3,
    status: 'active',
    sku: 'NX-ACC-004',
    images: [{ url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600' }],
  },
  {
    _id: 'prod_5',
    title: 'Pleated Cashmere Blend Trousers',
    slug: 'pleated-cashmere-blend-trousers',
    category: "Men's Clothing",
    basePrice: 4799,
    stock: 0,
    status: 'archived',
    sku: 'NX-TRS-005',
    images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=600' }],
  },
];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>(SAMPLE_PRODUCTS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  useEffect(() => {
    fetch('/api/admin/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.data && data.data.length > 0) {
          setProducts(data.data);
        }
      })
      .catch(() => {
        // Fallback to sample data for preview
      });
  }, []);

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Are you sure you want to archive product: "${title}"?`)) {
      setProducts((prev) => prev.filter((p) => p._id !== id));
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || p.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <AdminShell
      title="Product Catalog & SKUs"
      subtitle="Manage collections, multi-variant matrices, inventory status, and pricing rules."
      actions={
        <Link
          href="/products/new"
          className="px-4 py-2 bg-[#1A1A2E] hover:bg-black text-white rounded-xl text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      }
    >
      {/* Controls & Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E8E4] flex flex-col md:flex-row justify-between items-center gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs bg-[#FAFAF8] border border-[#E8E8E4] px-3 py-2 rounded-xl focus:outline-none focus:border-black font-medium"
          >
            <option value="ALL">All Categories</option>
            <option value="Men's Clothing">Men's Clothing</option>
            <option value="Women's Clothing">Women's Clothing</option>
            <option value="Accessories">Accessories</option>
          </select>
          <span className="text-xs text-gray-400 font-mono ml-2">
            Showing {filtered.length} products
          </span>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
              <tr>
                <th className="py-3.5 px-6">Product</th>
                <th className="py-3.5 px-4">SKU</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Price (INR)</th>
                <th className="py-3.5 px-4">Stock Level</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
              {filtered.map((prod) => (
                <tr key={prod._id} className="hover:bg-gray-50/80 transition">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <img
                      src={prod.images?.[0]?.url || 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=200'}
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
                        <span>View live</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-mono font-semibold text-gray-600">
                    {prod.sku}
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
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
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
                  <td className="py-4 px-6 text-right space-x-1.5">
                    <button
                      onClick={() => alert(`Edit Product: ${prod.title}`)}
                      className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg transition"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(prod._id, prod.title)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Archive / Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
