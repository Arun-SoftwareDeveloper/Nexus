'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Plus, Trash2, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';

export default function AdminNewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState("Men's Clothing");
  const [fabric, setFabric] = useState('Italian Wool');
  const [color, setColor] = useState('Midnight Navy');
  const [basePrice, setBasePrice] = useState('2999');
  const [discountPrice, setDiscountPrice] = useState('2499');
  const [stock, setStock] = useState('50');
  const [gstRate, setGstRate] = useState('12');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&q=80&w=800');

  // AI Content State
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiGeneratedContent, setAiGeneratedContent] = useState<any>(null);

  // Auto-slug from title
  const handleTitleChange = (val: string) => {
    setTitle(val);
    const generatedSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    setSlug(generatedSlug);
  };

  const handleGenerateAiContent = () => {
    if (!title.trim()) {
      setErrorMessage('Please enter a Product Title first to generate AI content.');
      return;
    }
    setGeneratingAi(true);
    setErrorMessage(null);

    setTimeout(() => {
      const generated = {
        editorialDesc: `Crafted with meticulous attention to detail, this ${title} exemplifies timeless sartorial design. Cut from pure ${fabric} in rich ${color}, it provides exceptional drape, natural breathability, and lasting durability. Finished with signature horn fastenings and reinforced tonal topstitching.`,
        seoTitle: `${title} | Premium ${fabric} Fashion — NEXUS`,
        seoDescription: `Shop the ${title} in ${color}. Handcrafted from pure ${fabric} with signature sartorial detailing. Complimentary express delivery and 7-day returns.`,
        suggestedTags: [category.toLowerCase(), fabric.toLowerCase(), color.toLowerCase(), 'luxury', 'tailoring', 'artisanal'],
      };
      setAiGeneratedContent(generated);
      setGeneratingAi(false);
    }, 600);
  };

  const handleApplyAiContent = () => {
    if (aiGeneratedContent) {
      setDescription(aiGeneratedContent.editorialDesc);
      setAiGeneratedContent(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const payload = {
        title,
        slug,
        sku: sku || `NX-${Date.now().toString().slice(-6)}`,
        description,
        category,
        basePrice: Number(basePrice),
        discountPrice: discountPrice ? Number(discountPrice) : undefined,
        stock: Number(stock),
        gstRate: Number(gstRate),
        status: 'active',
        images: [{ url: imageUrl, altText: title }],
        variants: [
          { size: 'M', color, sku: `${sku || 'NX'}-M`, stock: Math.floor(Number(stock) / 2) },
          { size: 'L', color, sku: `${sku || 'NX'}-L`, stock: Math.floor(Number(stock) / 2) },
        ],
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || 'Failed to create product');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/products');
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error creating product.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminShell
      title="Create New Product"
      subtitle="Define catalog specifications, pricing in paise/INR, tax rules, and variant inventory."
      actions={
        <Link
          href="/products"
          className="px-3.5 py-1.5 bg-[#FAFAF8] border border-[#E8E8E4] hover:border-black rounded-lg text-xs font-semibold text-[#1A1A1A] transition inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Products</span>
        </Link>
      }
    >
      {success && (
        <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center gap-3 text-emerald-800 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Product created successfully! Redirecting to catalog...</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center justify-between text-rose-800 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button type="button" onClick={() => setErrorMessage(null)} className="text-rose-600 font-bold">✕</button>
        </div>
      )}

      {/* AI Content Generator Assistance Banner */}
      <div className="bg-gradient-to-r from-[#1A1A2E] to-[#2B2B44] text-white p-5 rounded-2xl flex flex-wrap items-center justify-between gap-4 shadow-sm border border-[#3A3A55]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-white">AI Catalog Copywriter & SEO Generator</h4>
            <p className="text-[11px] text-gray-300">
              Generates editorial descriptions, SEO metadata, and search tags. Admin review & approval required before applying.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiContent}
          disabled={generatingAi}
          className="px-4 py-2 bg-[#E8C547] hover:bg-[#D4B03A] text-[#1A1A2E] text-xs font-bold rounded-xl transition shadow flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{generatingAi ? 'Generating...' : 'Generate with AI'}</span>
        </button>
      </div>

      {/* AI Generated Content Review & Approval Card */}
      {aiGeneratedContent && (
        <div className="p-5 bg-white border border-[#E8C547] rounded-2xl shadow-md space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <span className="text-xs font-bold text-[#1A1A2E] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#E8C547]" />
              <span>Review AI Suggested Copy (Pending Admin Approval)</span>
            </span>
            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[10px] font-bold rounded-full">
              Review Required
            </span>
          </div>

          <div className="text-xs space-y-2 text-gray-700">
            <div>
              <span className="font-bold text-gray-900 block text-[11px]">Editorial Description:</span>
              <p className="p-2.5 bg-gray-50 rounded-lg text-[11px] mt-0.5 italic">{aiGeneratedContent.editorialDesc}</p>
            </div>
            <div>
              <span className="font-bold text-gray-900 block text-[11px]">SEO Title & Meta:</span>
              <p className="font-mono text-[10px] text-gray-600">{aiGeneratedContent.seoTitle}</p>
              <p className="text-[11px] text-gray-500">{aiGeneratedContent.seoDescription}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAiGeneratedContent(null)}
              className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg font-bold"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleApplyAiContent}
              className="px-4 py-1.5 bg-[#1A1A2E] text-white text-xs font-bold rounded-lg shadow hover:bg-black transition"
            >
              Approve & Apply to Form
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        {/* Core Details */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3">
            Core Specifications
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Product Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Italian Wool Double-Breasted Trench"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                URL Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="italian-wool-double-breasted-trench"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Master SKU <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="NX-TRN-001"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
              >
                <option value="Men's Clothing">Men's Clothing</option>
                <option value="Women's Clothing">Women's Clothing</option>
                <option value="Accessories">Accessories</option>
                <option value="Footwear">Footwear</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
              Editorial Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Crafted with pure Italian wool with cupro lining and horn buttons..."
              className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
            />
          </div>
        </div>

        {/* Pricing & GST */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3">
            Pricing & Fiscal Setup (INR)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Base Price (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="2999"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Discount Price (₹ Optional)
              </label>
              <input
                type="number"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="2499"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                GST Tax Bracket (%) <span className="text-red-500">*</span>
              </label>
              <select
                value={gstRate}
                onChange={(e) => setGstRate(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-medium"
              >
                <option value="5">5% (Essential Apparel &lt; ₹1,000)</option>
                <option value="12">12% (Standard Fashion &gt; ₹1,000)</option>
                <option value="18">18% (Luxury Leather & Accessories)</option>
                <option value="28">28% (Special Goods)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Media & Inventory */}
        <div className="bg-white p-6 rounded-2xl border border-[#E8E8E4] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#1A1A2E] border-b border-[#E8E8E4] pb-3">
            Visual Assets & Stock
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Primary Image URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-mono"
              />
              {imageUrl && (
                <div className="mt-2 w-20 h-24 rounded-lg overflow-hidden border border-[#E8E8E4]">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1A1A2E] mb-1">
                Initial Stock Allocation <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="50"
                className="w-full px-3.5 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-black font-bold"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                Automatic safety reservation kicks in when stock reaches &le; 5 units.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-bold rounded-xl transition shadow flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{loading ? 'Publishing Product...' : 'Publish to Catalog'}</span>
          </button>
          <Link
            href="/products"
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl transition"
          >
            Cancel
          </Link>
        </div>
      </form>
    </AdminShell>
  );
}
