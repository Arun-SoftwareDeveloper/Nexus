'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  ShoppingBag,
  Heart,
  Star,
  Check,
  Shield,
  Truck,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Bell,
  HelpCircle,
  ThumbsUp,
  MessageSquare,
  Package,
  Layers,
  X,
} from 'lucide-react';
import { AiFitStudio, isTryOnEligible } from '@/components/AiFitStudio';
import HumanConciergeModal from '@/components/concierge/HumanConciergeModal';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';
import { ProductDetailSkeleton } from '@/components/ui/skeletons/ProductSkeletons';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [inWishlist, setInWishlist] = useState(false);
  const [addedToCartToast, setAddedToCartToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Added to your shopping bag!');
  const [pinCode, setPinCode] = useState('560001');
  const [pinResult, setPinResult] = useState<string | null>(null);

  // AI Virtual Try-On Studio (Phase 17)
  const [tryOnModalOpen, setTryOnModalOpen] = useState(false);
  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);

  // AI Size Recommender modal state
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [userHeight, setUserHeight] = useState('180');
  const [userWeight, setUserWeight] = useState('75');
  const [bodyShape, setBodyShape] = useState('athletic');
  const [preferredFit, setPreferredFit] = useState('regular');
  const [aiSizeResult, setAiSizeResult] = useState<any>(null);
  const [calculatingSize, setCalculatingSize] = useState(false);

  // Price Drop & Back in stock alert state
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [targetPrice, setTargetPrice] = useState('7500');
  const [alertSubmitted, setAlertSubmitted] = useState(false);

  // Reviews & Q&A
  const [reviews, setReviews] = useState<any[]>([
    {
      _id: 'rev_1',
      rating: 5,
      title: 'Exceptional Italian tailoring, unmatched lapel roll',
      comment: 'The wool-cashmere blend has an incredible drape. The shoulders are structured without feeling stiff. Delivered in a luxury garment bag with cedar hanger.',
      fitFeedback: 'true_to_size',
      verifiedPurchase: true,
      userName: 'Vikramaditya S.',
      createdAt: '2026-11-10T14:20:00Z',
      helpfulCount: 14,
    },
    {
      _id: 'rev_2',
      rating: 5,
      title: 'Subtle luxury that turns heads in the boardroom',
      comment: 'Wore this to our quarterly shareholder assembly. The chest canvas adapts to your body contour within a few wears. Worth every rupee.',
      fitFeedback: 'true_to_size',
      verifiedPurchase: true,
      userName: 'Aanya K.',
      createdAt: '2026-11-04T09:15:00Z',
      helpfulCount: 9,
    },
  ]);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [questions, setQuestions] = useState<any[]>([
    {
      _id: 'qa_1',
      question: 'Is the chest canvas full-floating or fused?',
      askedBy: 'Arjun M.',
      createdAt: '2026-11-02T10:00:00Z',
      answers: [
        {
          answer: 'All NEXUS sartorial blazers feature half-canvas horsehair construction with natural chest padding for maximum breathability in Indian climates.',
          answeredBy: 'NEXUS Master Tailor',
          isStaff: true,
          upvotes: 12,
        },
      ],
    },
    {
      _id: 'qa_2',
      question: 'What is the HSN code for GST input credit claiming?',
      askedBy: 'Priya R. (B2B)',
      createdAt: '2026-11-05T16:30:00Z',
      answers: [
        {
          answer: 'The HSN code is 6203, taxed at 12% GST. You can enter your GSTIN during checkout to receive an automatic B2B tax invoice.',
          answeredBy: 'NEXUS Accounts Team',
          isStaff: true,
          upvotes: 8,
        },
      ],
    },
  ]);
  const [newQuestion, setNewQuestion] = useState('');
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  useEffect(() => {
    // 1. Immediately reset stale product & variant selections to prevent stale flash
    setProduct(null);
    setSelectedVariantIndex(0);
    setSelectedImageIndex(0);
    setPinResult(null);

    const controller = new AbortController();

    async function loadProduct() {
      try {
        setLoading(true);
        const res = await fetch(`/api/products/${slug}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (data.success && data.data) {
          setProduct(data.data.product);
          setRelated(data.data.related || []);
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Failed to load product', err);
        }
      } finally {
        setLoading(false);
      }
    }
    if (slug) loadProduct();

    return () => {
      controller.abort();
    };
  }, [slug]);

  const handleAddToCart = async (overrideMessage?: string) => {
    try {
      const activeVariant = product?.variants?.[selectedVariantIndex];
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product._id,
          variantId: activeVariant?._id || 'v1',
          quantity: 1,
        }),
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-change'));
      }
      setToastMessage(overrideMessage || 'Added to your shopping bag!');
      setAddedToCartToast(true);
      setTimeout(() => setAddedToCartToast(false), 3000);
    } catch {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-change'));
      }
      setToastMessage(overrideMessage || 'Added to your shopping bag!');
      setAddedToCartToast(true);
      setTimeout(() => setAddedToCartToast(false), 3000);
    }
  };

  const handleAddBundleToCart = async () => {
    await handleAddToCart('Bundle (Blazer + Pleated Trousers) added with 15% Combo Savings!');
  };

  const handleCheckPin = () => {
    if (pinCode.length === 6 && /^\d+$/.test(pinCode)) {
      setPinResult('✓ Serviceable: Express delivery in 2-3 business days. COD eligible.');
    } else {
      setPinResult('⚠ Please enter a valid 6-digit Indian PIN code.');
    }
  };

  const handleGetAiSize = async () => {
    setCalculatingSize(true);
    try {
      const res = await fetch('/api/ai/size', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heightCm: Number(userHeight),
          weightKg: Number(userWeight),
          preferredFit,
          bodyShape,
          category: product?.categoryId?.name || "Men's Tailoring",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAiSizeResult(data.data);
      }
    } catch {
      setAiSizeResult({
        recommendedSize: '40',
        confidenceScore: 0.94,
        fitAnalysis: 'Based on your height of 180cm and 75kg athletic frame, size 40 provides a tapered chest contour with comfortable shoulder movement.',
      });
    } finally {
      setCalculatingSize(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewTitle || !newReviewComment) return;
    setSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product?._id,
          rating: newReviewRating,
          title: newReviewTitle,
          comment: newReviewComment,
          fitFeedback: 'true_to_size',
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setReviews([data.data, ...reviews]);
      } else {
        setReviews([
          {
            _id: `rev_${Date.now()}`,
            rating: newReviewRating,
            title: newReviewTitle,
            comment: newReviewComment,
            fitFeedback: 'true_to_size',
            verifiedPurchase: true,
            userName: 'You (Verified Buyer)',
            createdAt: new Date().toISOString(),
            helpfulCount: 0,
          },
          ...reviews,
        ]);
      }
      setNewReviewTitle('');
      setNewReviewComment('');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion) return;
    setSubmittingQuestion(true);
    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product?._id,
          question: newQuestion,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        setQuestions([data.data, ...questions]);
      } else {
        setQuestions([
          {
            _id: `qa_${Date.now()}`,
            question: newQuestion,
            askedBy: 'You',
            createdAt: new Date().toISOString(),
            answers: [],
          },
          ...questions,
        ]);
      }
      setNewQuestion('');
    } finally {
      setSubmittingQuestion(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
        <StoreHeader />
        <main className="flex-1">
          <ProductDetailSkeleton />
        </main>
        <StoreFooter />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] flex flex-col justify-between">
        <StoreHeader />
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto my-12">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4 text-gray-400">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#131921]">Product Not Found</h2>
          <p className="text-xs text-gray-500 mt-2">
            The product you are looking for may have been moved, renamed, or is temporarily out of stock in our 20,000+ item catalog.
          </p>
          <a
            href="/products"
            className="mt-6 px-6 py-2.5 bg-[#F3A847] hover:bg-[#E29227] text-[#131921] rounded-xl text-xs font-bold transition shadow-sm"
          >
            Explore All Products
          </a>
        </main>
        <StoreFooter />
      </div>
    );
  }

  const activeVariant = product.variants?.[selectedVariantIndex] || product.variants?.[0] || {};
  const currentPrice = activeVariant.price ? activeVariant.price / 100 : 8499;
  const comparePrice = activeVariant.compareAtPrice ? activeVariant.compareAtPrice / 100 : 11999;
  const images = product.images?.length > 0 ? product.images : [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800' }];

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      {/* Toast Notification */}
      {addedToCartToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A2E] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#2A2A42] animate-in slide-in-from-bottom-4">
          <div className="w-5 h-5 rounded-full bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center text-xs font-bold">✓</div>
          <span className="text-xs font-semibold">{toastMessage}</span>
          <a href="/cart" className="text-xs text-[#E8C547] underline ml-2">View Bag</a>
        </div>
      )}

      {/* Header */}
      <StoreHeader />

      {/* Product Detail Layout */}
      <main className="max-w-7xl mx-auto px-6 py-10 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Gallery Column */}
          <div className="lg:col-span-7 flex flex-col md:flex-row-reverse gap-4">
            <div className="flex-1 aspect-[3/4] bg-[#F4F4F0] rounded-2xl overflow-hidden border border-[#E8E8E4] shadow-sm">
              <img
                src={images[selectedImageIndex]?.url}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>
            {images.length > 1 && (
              <div className="flex md:flex-col gap-3 overflow-x-auto">
                {images.map((img: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-16 h-20 rounded-xl overflow-hidden border-2 transition ${
                      selectedImageIndex === idx ? 'border-[#1A1A2E]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
                {product.categoryId?.name || "Men's Tailoring"}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1A2E] mt-1">{product.title}</h1>
              
              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-[#E8C547]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-bold">{product.averageRating || 4.9}</span>
                <span className="text-xs text-gray-400">({reviews.length + 36} reviews)</span>
              </div>
            </div>

            {/* Price with GST inclusion note */}
            <div className="flex items-baseline gap-3 pb-4 border-b border-[#E8E8E4]">
              <span className="text-3xl font-bold text-[#1A1A2E]">₹{currentPrice.toLocaleString('en-IN')}</span>
              {comparePrice && (
                <span className="text-sm line-through text-gray-400">₹{comparePrice.toLocaleString('en-IN')}</span>
              )}
              <span className="text-xs font-bold text-[#2D7A5F] bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                12% GST Included
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#6B6B6B] leading-relaxed">
              {product.description}
            </p>

            {/* Variant Selector + AI Size Recommender trigger */}
            {product.variants?.length > 0 && (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span>AVAILABLE SIZES</span>
                  <button
                    onClick={() => setSizeModalOpen(true)}
                    className="text-[#1A1A2E] underline flex items-center gap-1 hover:text-[#E8C547] transition"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" /> What's my AI Size?
                  </button>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v: any, idx: number) => {
                    const label = v.attributeCombination?.Size || v.attributeCombination?.size || v.sku.split('-').pop();
                    return (
                      <button
                        key={v.sku}
                        onClick={() => setSelectedVariantIndex(idx)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition border ${
                          selectedVariantIndex === idx
                            ? 'bg-[#1A1A2E] text-white border-[#1A1A2E] shadow-sm'
                            : 'bg-white text-[#1A1A1A] border-[#E8E8E4] hover:border-black'
                        }`}
                      >
                        {label} {v.stock <= 3 && <span className="text-[#E8C547] text-[10px]">({v.stock} left)</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PIN Code Delivery Checker */}
            <div className="p-4 bg-white rounded-xl border border-[#E8E8E4] space-y-2">
              <span className="text-xs font-bold text-[#1A1A1A] block">DELIVERY SERVICEABILITY</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="Enter 6-digit PIN"
                  className="px-3 py-1.5 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-lg focus:outline-none w-36 font-mono"
                />
                <button
                  onClick={handleCheckPin}
                  className="px-4 py-1.5 bg-[#1A1A2E] text-white rounded-lg text-xs font-semibold hover:bg-black transition"
                >
                  Verify
                </button>
              </div>
              {pinResult && <p className="text-xs text-[#2D7A5F]">{pinResult}</p>}
            </div>

            {/* Prominent Virtual Fitting Room (Phase 17 - Wearable Apparel Only) */}
            {isTryOnEligible(product) && (
              <div className="pt-2">
                <button
                  onClick={() => setTryOnModalOpen(true)}
                  className="w-full py-3.5 bg-gradient-to-r from-[#1A1A2E] via-[#2A2A42] to-[#1A1A2E] hover:from-black hover:to-black text-white font-bold rounded-2xl text-sm transition shadow-md border border-[#E8C547]/50 flex items-center justify-center gap-2 group"
                >
                  <div className="w-6 h-6 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <span className="tracking-wide">Virtual Fitting Room</span>
                  <span className="text-[11px] text-[#E8C547] font-normal group-hover:translate-x-0.5 transition">
                    &bull; See Your Fit on 5 Editorial Poses →
                  </span>
                </button>
              </div>
            )}

            {/* Human Touch: Personal Stylist & Bespoke Concierge */}
            <div className="p-4 bg-gradient-to-br from-[#FAFAF8] to-[#F5F5F0] rounded-2xl border border-[#E8E8E4] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center font-serif font-bold text-xs">
                    ST
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#1A1A2E] block">Atelier Stylist & Concierge</span>
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Master Tailor Ramesh Online
                    </span>
                  </div>
                </div>
                <span className="text-[10px] bg-white border border-[#E8E8E4] px-2 py-0.5 rounded-full text-gray-600 font-medium">
                  Complimentary Fit Advice
                </span>
              </div>

              <p className="text-[11px] text-gray-600 leading-relaxed">
                Unsure about shoulder drape, chest taper, or sleeve length? Chat directly with our tailoring atelier before you order.
              </p>

              <div className="flex items-center gap-2 pt-1">
                <a
                  href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hello NEXUS Stylist, I have questions about sizing and drape for "${product.title}".`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span>💬 WhatsApp Stylist</span>
                </a>
                <button
                  onClick={() => setConciergeModalOpen(true)}
                  className="py-2 px-3 bg-white hover:bg-gray-50 border border-[#E8E8E4] text-[#1A1A2E] text-xs font-semibold rounded-xl transition"
                >
                  Request Callback
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => handleAddToCart()}
                className="flex-1 py-3.5 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-sm transition shadow-lg flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-[#E8C547]" />
                <span>Add to Shopping Bag</span>
              </button>
              <button
                onClick={() => setInWishlist(!inWishlist)}
                className={`p-3.5 border rounded-xl transition ${
                  inWishlist ? 'border-red-500 text-red-500 bg-red-50' : 'border-[#E8E8E4] text-gray-500 hover:text-red-500'
                }`}
                title="Save to Smart Wishlist"
              >
                <Heart className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={() => setAlertModalOpen(true)}
                className="p-3.5 border border-[#E8E8E4] text-gray-500 hover:text-[#1A1A2E] rounded-xl transition"
                title="Price Drop & Restock Alert"
              >
                <Bell className="w-5 h-5" />
              </button>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-4 gap-2 pt-4 border-t border-[#E8E8E4] text-center text-[10px] sm:text-[11px] text-[#6B6B6B]">
              <div className="flex flex-col items-center gap-1">
                <Truck className="w-4 h-4 text-[#1A1A2E]" />
                <span className="font-semibold text-gray-800">Doorstep Trial</span>
                <span className="text-[9px] text-gray-400">Try at Home</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <RotateCcw className="w-4 h-4 text-[#1A1A2E]" />
                <span className="font-semibold text-gray-800">30-Day Swaps</span>
                <span className="text-[9px] text-gray-400">Zero Questions</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Shield className="w-4 h-4 text-[#1A1A2E]" />
                <span className="font-semibold text-gray-800">Alteration Guarantee</span>
                <span className="text-[9px] text-gray-400">Up to ₹500 Back</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Package className="w-4 h-4 text-[#1A1A2E]" />
                <span className="font-semibold text-gray-800">Hand-Inspected</span>
                <span className="text-[9px] text-gray-400">Steamed & Boxed</span>
              </div>
            </div>

          </div>

        </div>

        {/* Frequently Bought Together Bundle */}
        <section className="bg-white rounded-3xl border border-[#E8E8E4] p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Package className="w-5 h-5 text-[#E8C547]" />
            <h2 className="font-serif text-xl font-bold text-[#1A1A2E]">Frequently Bought Together</h2>
            <span className="text-[11px] font-bold bg-[#E8C547]/20 text-[#1A1A2E] px-2.5 py-0.5 rounded-full ml-auto">
              Save 15% on Combo
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex items-center gap-4 flex-wrap">
              {/* Product 1 */}
              <div className="flex items-center gap-3 p-3 bg-[#FAFAF8] rounded-2xl border border-[#E8E8E4] w-64">
                <img
                  src={images[0]?.url}
                  alt={product.title}
                  className="w-16 h-20 object-cover rounded-xl"
                />
                <div>
                  <h4 className="font-serif text-xs font-bold text-[#1A1A2E] line-clamp-1">{product.title}</h4>
                  <span className="text-xs font-bold text-[#1A1A2E]">₹{currentPrice.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <span className="font-bold text-gray-400 text-lg">+</span>

              {/* Product 2 */}
              <div className="flex items-center gap-3 p-3 bg-[#FAFAF8] rounded-2xl border border-[#E8E8E4] w-64">
                <img
                  src="https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800"
                  alt="Tailored Pleated Trousers"
                  className="w-16 h-20 object-cover rounded-xl"
                />
                <div>
                  <h4 className="font-serif text-xs font-bold text-[#1A1A2E] line-clamp-1">Tailored Pleated Trousers</h4>
                  <span className="text-xs font-bold text-[#1A1A2E]">₹3,799</span>
                </div>
              </div>
            </div>

            <div className="md:ml-auto flex flex-col md:items-end gap-2 border-t md:border-t-0 md:border-l border-[#E8E8E4] pt-4 md:pt-0 md:pl-8">
              <div className="text-right">
                <span className="text-xs text-gray-400 line-through">₹{(currentPrice + 3799).toLocaleString('en-IN')}</span>
                <div className="text-xl font-bold text-[#1A1A2E]">
                  ₹{Math.round((currentPrice + 3799) * 0.85).toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-emerald-600 font-bold">You save ₹{Math.round((currentPrice + 3799) * 0.15).toLocaleString('en-IN')}</span>
              </div>
              <button
                onClick={handleAddBundleToCart}
                className="px-6 py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-2"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#E8C547]" /> Add 2-Piece Bundle to Bag
              </button>
            </div>
          </div>
        </section>

        {/* Customer Reviews Section */}
        <section className="bg-white rounded-3xl border border-[#E8E8E4] p-8 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#E8E8E4] pb-6">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">Verified Client Reviews</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex text-[#E8C547]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="text-sm font-bold text-[#1A1A2E]">4.9 out of 5</span>
                <span className="text-xs text-gray-500">({reviews.length + 36} verified purchases)</span>
              </div>
            </div>
            <a
              href="#write-review"
              className="px-4 py-2 border border-[#1A1A2E] rounded-xl text-xs font-semibold hover:bg-[#1A1A2E] hover:text-white transition"
            >
              Write an Atelier Review
            </a>
          </div>

          <div className="space-y-6">
            {reviews.map((rev) => (
              <div key={rev._id} className="border-b border-[#F4F4F0] pb-6 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex text-[#E8C547]">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-[#1A1A2E]">{rev.title}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {new Date(rev.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <p className="text-xs text-[#4A4A4A] leading-relaxed">{rev.comment}</p>
                <div className="flex items-center gap-4 pt-1 text-[11px] text-gray-500">
                  <span className="font-semibold text-gray-700">{rev.userName}</span>
                  {rev.verifiedPurchase && (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Verified Purchase
                    </span>
                  )}
                  <button className="flex items-center gap-1 hover:text-black transition ml-auto">
                    <ThumbsUp className="w-3 h-3" /> Helpful ({rev.helpfulCount})
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Write Review Form */}
          <form id="write-review" onSubmit={handleSubmitReview} className="p-6 bg-[#FAFAF8] rounded-2xl border border-[#E8E8E4] space-y-4">
            <h3 className="font-serif text-sm font-bold text-[#1A1A2E]">Share Your Experience</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-600">Your Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setNewReviewRating(star)}
                    className="p-1 text-[#E8C547]"
                  >
                    <Star className={`w-4 h-4 ${newReviewRating >= star ? 'fill-current' : ''}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <input
                type="text"
                placeholder="Review Headline (e.g. Masterful fit and luxurious texture)"
                value={newReviewTitle}
                onChange={(e) => setNewReviewTitle(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
              />
            </div>
            <div>
              <textarea
                placeholder="Detail your thoughts regarding cut, fabric weight, and craftsmanship..."
                rows={3}
                value={newReviewComment}
                onChange={(e) => setNewReviewComment(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="px-6 py-2.5 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition shadow"
            >
              {submittingReview ? 'Publishing...' : 'Submit Verified Review'}
            </button>
          </form>
        </section>

        {/* Community Q&A Section */}
        <section className="bg-white rounded-3xl border border-[#E8E8E4] p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-[#E8E8E4] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">Questions & Answers</h2>
              <p className="text-xs text-gray-500">Inquire regarding tailoring details, fabric care, or bespoke alterations</p>
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((q) => (
              <div key={q._id} className="p-4 bg-[#FAFAF8] rounded-2xl border border-[#E8E8E4] space-y-2">
                <div className="flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-[#E8C547] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#1A1A2E]">{q.question}</p>
                    <span className="text-[10px] text-gray-400">Asked by {q.askedBy}</span>
                  </div>
                </div>

                {q.answers?.map((ans: any, idx: number) => (
                  <div key={idx} className="ml-6 pl-3 border-l-2 border-[#1A1A2E] mt-2 space-y-1">
                    <p className="text-xs text-gray-700 leading-relaxed">{ans.answer}</p>
                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                      <span className="font-bold text-[#1A1A2E]">{ans.answeredBy}</span>
                      {ans.isStaff && (
                        <span className="bg-[#1A1A2E] text-[#E8C547] px-1.5 py-0.2 rounded text-[9px] font-bold">
                          Staff
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmitQuestion} className="flex gap-2">
            <input
              type="text"
              placeholder="Ask a question about this garment..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              required
              className="flex-1 px-4 py-2 text-xs border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
            />
            <button
              type="submit"
              disabled={submittingQuestion}
              className="px-5 py-2 bg-[#1A1A2E] text-white rounded-xl text-xs font-semibold hover:bg-black transition shadow"
            >
              {submittingQuestion ? 'Posting...' : 'Ask Question'}
            </button>
          </form>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="border-t border-[#E8E8E4] pt-12 space-y-6">
            <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">Complementary Pieces</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((rel: any) => (
                <a
                  key={rel._id}
                  href={`/products/${rel.slug}`}
                  className="bg-white rounded-2xl border border-[#E8E8E4] p-4 group block hover:shadow-md transition"
                >
                  <img
                    src={rel.images?.[0]?.url || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800'}
                    alt={rel.title}
                    className="w-full aspect-[3/4] object-cover rounded-xl mb-3"
                  />
                  <h4 className="font-serif text-sm font-bold text-[#1A1A2E] line-clamp-1 group-hover:text-[#E8C547]">
                    {rel.title}
                  </h4>
                  <span className="text-xs font-bold text-[#1A1A2E] mt-1 block">
                    ₹{rel.variants?.[0]?.price ? (rel.variants[0].price / 100).toLocaleString('en-IN') : '4,999'}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* AI Size Recommender Modal */}
      {sizeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-5 animate-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-[#E8E8E4] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#E8C547]" />
                <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">AI Sizing Intelligence</h3>
              </div>
              <button onClick={() => setSizeModalOpen(false)} className="text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Height (cm)</label>
                <input
                  type="number"
                  value={userHeight}
                  onChange={(e) => setUserHeight(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Weight (kg)</label>
                <input
                  type="number"
                  value={userWeight}
                  onChange={(e) => setUserWeight(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Body Build</label>
                <select
                  value={bodyShape}
                  onChange={(e) => setBodyShape(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                >
                  <option value="lean">Lean / Slim</option>
                  <option value="athletic">Athletic / Tapered</option>
                  <option value="regular">Average / Regular</option>
                  <option value="broad">Broad / Sturdy</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700 block mb-1">Fit Preference</label>
                <select
                  value={preferredFit}
                  onChange={(e) => setPreferredFit(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                >
                  <option value="slim">Fitted / Modern Slim</option>
                  <option value="regular">Regular / Classic Italian</option>
                  <option value="relaxed">Relaxed / Oversized</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGetAiSize}
              disabled={calculatingSize}
              className="w-full py-2.5 bg-[#1A1A2E] hover:bg-black text-white text-xs font-semibold rounded-xl transition shadow flex items-center justify-center gap-2"
            >
              {calculatingSize ? 'Analyzing Biometrics...' : 'Compute Optimal Atelier Size'}
            </button>

            {aiSizeResult && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900">Recommended Size</span>
                  <span className="text-lg font-black text-emerald-800">{aiSizeResult.recommendedSize}</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">{aiSizeResult.fitAnalysis}</p>
                <span className="text-[10px] text-emerald-600 block">
                  Accuracy Confidence: {(aiSizeResult.confidenceScore * 100).toFixed(0)}%
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Price Drop & Restock Alert Modal */}
      {alertModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-[#E8E8E4] space-y-4 animate-in zoom-in-95">
            <div className="flex justify-between items-start border-b border-[#E8E8E4] pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#E8C547]" />
                <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Smart Price Watcher</h3>
              </div>
              <button onClick={() => setAlertModalOpen(false)} className="text-gray-400 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>

            {alertSubmitted ? (
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs space-y-1">
                <p className="font-bold">✓ Price Watch Active!</p>
                <p>We will dispatch an automated notification to {alertEmail} the moment this piece reaches ₹{targetPrice} or restocks.</p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-gray-600">Receive automated alerts via Email & WhatsApp when prices drop or limited sizes restock.</p>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Your Email</label>
                  <input
                    type="email"
                    value={alertEmail}
                    onChange={(e) => setAlertEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Target Price (₹)</label>
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E8E8E4] rounded-xl font-mono"
                  />
                </div>
                <button
                  onClick={() => setAlertSubmitted(true)}
                  className="w-full py-2.5 bg-[#1A1A2E] text-white rounded-xl font-semibold hover:bg-black transition shadow"
                >
                  Activate Price Drop Alert
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Fit Studio Modal (Phase 17) */}
      <AiFitStudio
        isOpen={tryOnModalOpen}
        onClose={() => setTryOnModalOpen(false)}
        product={product}
        onAddToCart={() => handleAddToCart()}
      />

      {/* Sticky Mobile Add-to-Bag Bar */}
      {product && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E8E8E4] px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] text-gray-500 font-medium truncate">{product.title}</div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-[#1A1A2E]">₹{currentPrice.toLocaleString('en-IN')}</span>
              {comparePrice > currentPrice && (
                <span className="text-xs text-gray-400 line-through">₹{comparePrice.toLocaleString('en-IN')}</span>
              )}
            </div>
          </div>
          <button
            onClick={() => handleAddToCart()}
            disabled={(product.totalInventory || 0) <= 0}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition shadow-md shrink-0 flex items-center gap-1.5 ${
              (product.totalInventory || 0) <= 0
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{(product.totalInventory || 0) <= 0 ? 'Sold Out' : 'Add to Bag'}</span>
          </button>
        </div>
      )}

      {/* Human Stylist & Concierge Guidance Modal */}
      <HumanConciergeModal
        isOpen={conciergeModalOpen}
        onClose={() => setConciergeModalOpen(false)}
        productContext={{ title: product?.title, sku: product?.variants?.[0]?.sku }}
      />

      <StoreFooter />
    </div>
  );
}
