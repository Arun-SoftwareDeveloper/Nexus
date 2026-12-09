'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Upload,
  X,
  Camera,
  CheckCircle2,
  AlertCircle,
  RotateCw,
  ShoppingBag,
  Sliders,
  Maximize2,
  Minimize2,
  Trash2,
  ShieldCheck,
  ChevronRight,
  Info,
  Layers,
  ArrowRight,
  Download,
  Eye,
} from 'lucide-react';
import { VirtualTryOnRecord, GarmentCategory } from '@nexus/types';

/**
 * Universal Category Eligibility Helper for AI Virtual Try-On
 * Strictly filters out non-wearables (purses, handbags, wallets, accessories, shoes, jewelry).
 * Only returns true for genuine wearable apparel (blazers, shirts, dresses, jackets, tops).
 */
export function isTryOnEligible(product: any): boolean {
  if (!product) return false;
  const title = (product.title || '').toLowerCase();
  const category = (
    product.categoryId?.name ||
    product.category?.name ||
    product.categoryName ||
    product.category ||
    ''
  ).toLowerCase();
  const tags = Array.isArray(product.tags) ? product.tags.join(' ').toLowerCase() : '';
  const combined = `${title} ${category} ${tags}`.trim();

  // Non-wearable keywords (explicit exclusion: electronics, kitchen, books, supplements, bags, footwear, etc.)
  const nonWearables = [
    'purse', 'bag', 'handbag', 'tote', 'satchel', 'backpack', 'clutch', 'wallet', 'duffle',
    'crossbody', 'pouch', 'briefcase', 'holder', 'luggage', 'shoes', 'sneaker', 'boot',
    'heel', 'sandal', 'loafer', 'footwear', 'watch', 'smartwatch', 'timepiece', 'jewelry',
    'jewellery', 'ring', 'necklace', 'bracelet', 'earring', 'pendant', 'belt', 'sunglasses',
    'glasses', 'eyewear', 'cap', 'hat', 'scarf', 'tie', 'cufflink', 'socks', 'gloves',
    'perfume', 'cologne', 'fragrance', 'mist', 'scent', 'cosmetic', 'makeup', 'skincare',
    'decor', 'gadget', 'accessory', 'accessories',
    'electronic', 'electronics', 'phone', 'smartphone', 'iphone', 'android', 'laptop',
    'macbook', 'computer', 'monitor', 'keyboard', 'mouse', 'headphone', 'earphone',
    'earbud', 'speaker', 'bluetooth', 'camera', 'television', 'tv', 'tablet', 'ipad',
    'charger', 'cable', 'adapter', 'router', 'printer', 'console', 'gaming', 'appliance',
    'kitchen', 'mixer', 'blender', 'grinder', 'toaster', 'kettle', 'microwave', 'oven',
    'fridge', 'refrigerator', 'washing', 'vacuum', 'fan', 'heater', 'iron', 'lamp',
    'furniture', 'chair', 'table', 'desk', 'sofa', 'bed', 'mattress', 'pillow', 'curtain',
    'book', 'novel', 'paperback', 'hardcover', 'magazine', 'notebook', 'pen', 'stationery',
    'supplement', 'protein', 'vitamin', 'capsule', 'medicine', 'shampoo', 'conditioner',
    'lotion', 'cream', 'soap', 'toothpaste', 'toothbrush', 'dumbbell', 'yoga', 'fitness'
  ];

  if (
    nonWearables.some((kw) => {
      const regex = new RegExp(`\\b${kw}\\b`, 'i');
      return regex.test(combined) || combined.includes(kw);
    })
  ) {
    return false;
  }

  // Wearable apparel keywords
  const wearables = [
    'blazer', 'suit', 'jacket', 'coat', 'tuxedo', 'waistcoat', 'overcoat',
    'shirt', 't-shirt', 'tshirt', 'tee', 'polo', 'top', 'blouse', 'tunic',
    'sweater', 'cardigan', 'knitwear', 'hoodie', 'sweatshirt', 'pullover',
    'dress', 'gown', 'jumpsuit', 'romper', 'saree', 'lehenga', 'kurta', 'sherwani',
    'trouser', 'pant', 'chino', 'jean', 'denim', 'cargo', 'skirt'
  ];

  return wearables.some((w) => combined.includes(w));
}

interface AiFitStudioProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    _id: string;
    id?: string;
    title: string;
    price: number;
    compareAtPrice?: number;
    category?: { name: string };
    images?: Array<{ url: string }>;
    variants?: Array<{
      sku: string;
      price: number;
      attributeCombination?: Record<string, string>;
      stock?: number;
      images?: string[];
    }>;
  };
  onAddToCart?: (variantSku: string, size: string) => void;
}

export function AiFitStudio({ isOpen, onClose, product, onAddToCart }: AiFitStudioProps) {
  const [personImage, setPersonImage] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColor, setSelectedColor] = useState<string>('Default');
  const [consentGiven, setConsentGiven] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentJob, setCurrentJob] = useState<VirtualTryOnRecord | null>(null);
  const [activePoseIndex, setActivePoseIndex] = useState(0);
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100 for before/after comparison
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Multiple product try-on history during session
  const [sessionHistory, setSessionHistory] = useState<VirtualTryOnRecord[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<any[]>([]);

  // Prime membership & try-on quota (Prime = unlimited; Non-Prime = 10 free uses)
  const [quota, setQuota] = useState<{
    isPrime: boolean;
    usageCount: number;
    quotaLimit: number;
    remainingCredits: number;
    canGenerate: boolean;
    upgradeMessage?: string;
  }>({
    isPrime: false,
    usageCount: 0,
    quotaLimit: 10,
    remainingCredits: 10,
    canGenerate: true,
  });
  const [upgradingPrime, setUpgradingPrime] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize session ID from localStorage or generate
  const getSessionId = () => {
    if (typeof window === 'undefined') return 'session_guest';
    let sid = localStorage.getItem('nexus_tryon_session_id');
    if (!sid) {
      sid = `vton_sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      localStorage.setItem('nexus_tryon_session_id', sid);
    }
    return sid;
  };

  // Re-use previously uploaded photo from current session if available
  useEffect(() => {
    if (isOpen) {
      const savedPhoto = localStorage.getItem('nexus_tryon_saved_photo');
      if (savedPhoto && !personImage) {
        setPersonImage(savedPhoto);
      }
      fetchHistory();
      fetchCatalogRecommendations();
      fetchQuota();
    }
  }, [isOpen]);

  const fetchQuota = async () => {
    try {
      const sid = getSessionId();
      const res = await fetch(`/api/try-on/quota?sessionId=${sid}`);
      const data = await res.json();
      if (data.success && data.quota) {
        setQuota(data.quota);
      }
    } catch (err) {
      console.warn('Failed to fetch try-on quota', err);
    }
  };

  const handleUpgradePrime = async () => {
    setUpgradingPrime(true);
    try {
      const res = await fetch('/api/account/upgrade-prime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'customer@demo.com' }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusToast('👑 NEXUS Prime Activated! Unlimited Virtual Try-On Unlocked.');
        await fetchQuota();
      } else {
        setUploadError(data.error || 'Failed to activate Prime.');
      }
    } catch (e: any) {
      setUploadError(e.message || 'Error activating Prime.');
    } finally {
      setUpgradingPrime(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const sid = getSessionId();
      const res = await fetch(`/api/try-on/history?sessionId=${sid}`);
      const data = await res.json();
      if (data.success && data.history) {
        setSessionHistory(data.history);
      }
    } catch (err) {
      console.warn('Failed to fetch try-on session history', err);
    }
  };

  const fetchCatalogRecommendations = async () => {
    try {
      const res = await fetch('/api/products?q=shirt&limit=12');
      const data = await res.json();
      const list = data.products || data.data || [];
      setCatalogProducts(
        list
          .filter(isTryOnEligible)
          .filter((p: any) => p._id !== product._id && p._id !== product.id)
      );
    } catch (err) {
      console.warn('Failed to load alternate try-on garments', err);
    }
  };

  if (!isOpen) return null;

  // Handle Photo File Upload
  const handleFileUpload = (file: File) => {
    setUploadError(null);

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setUploadError('Invalid format. Please upload a JPEG, PNG, or WebP photograph.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10MB limit. Please upload a compressed image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setPersonImage(base64);
      try {
        localStorage.setItem('nexus_tryon_saved_photo', base64);
      } catch (err) {
        // LocalStorage quota fallback
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // Trigger AI Generation
  const handleGenerate = async () => {
    if (!personImage) {
      setUploadError('Please upload your photograph first.');
      return;
    }
    if (!consentGiven) {
      setUploadError('Please give explicit consent for processing.');
      return;
    }

    setIsGenerating(true);
    setUploadError(null);
    setStatusToast('Initializing AI Virtual Try-On workflow...');

    try {
      const sid = getSessionId();
      const res = await fetch('/api/try-on/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personImage,
          productId: product._id || product.id,
          selectedSize,
          selectedColor,
          sessionId: sid,
          consentGiven: true,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to start try-on generation');
      }

      const jobId = data.jobId;
      setCurrentJob(data.record);

      // Poll for completion (up to 45 seconds)
      const pollStart = Date.now();
      const interval = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/try-on/status/${jobId}`);
          const statusData = await statusRes.json();

          if (statusData.success && statusData.record) {
            setCurrentJob(statusData.record);

            if (
              statusData.record.generationStatus === 'COMPLETED' ||
              statusData.record.generationStatus === 'FALLBACK_PREVIEW' ||
              statusData.record.generationStatus === 'FAILED' ||
              Date.now() - pollStart > 45000
            ) {
              clearInterval(interval);
              setIsGenerating(false);

              if (statusData.record.generationStatus === 'COMPLETED') {
                setStatusToast('Fit look generated with high-fidelity identity preservation!');
              } else if (statusData.record.generationStatus === 'FALLBACK_PREVIEW') {
                setStatusToast('Visual alignment preview ready with your facial identity.');
              } else if (statusData.record.generationStatus === 'FAILED') {
                setUploadError(statusData.record.errorMessage || 'AI generation failed. Please try again.');
              }

              fetchHistory();
              fetchQuota();
            }
          }
        } catch (pollErr) {
          console.warn('Error polling try-on status', pollErr);
        }
      }, 1000);
    } catch (err: any) {
      setIsGenerating(false);
      setUploadError(err.message || 'Error communicating with AI engine.');
      fetchQuota();
    }
  };

  // Secure Photo Deletion
  const handleDeletePhoto = async () => {
    if (currentJob?.jobId) {
      try {
        await fetch('/api/try-on/delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId: currentJob.jobId,
            sessionId: getSessionId(),
          }),
        });
      } catch (e) {
        console.warn('Error deleting photo from server', e);
      }
    }
    setPersonImage(null);
    setCurrentJob(null);
    localStorage.removeItem('nexus_tryon_saved_photo');
    setStatusToast('Photograph and try-on session permanently purged.');
  };

  // Add to Bag Attribution
  const handleAddToCartClick = async () => {
    if (currentJob?.jobId) {
      try {
        await fetch('/api/try-on/cart-attribution', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jobId: currentJob.jobId }),
        });
      } catch (e) {
        console.warn('Attribution error', e);
      }
    }

    const primaryVariant = product.variants?.[0]?.sku || `SKU-${product._id || product.id}`;
    if (onAddToCart) {
      onAddToCart(primaryVariant, selectedSize);
    }
    setStatusToast(`Added ${product.title} (Size: ${selectedSize}) to Bag!`);
  };

  // Slider Mouse/Touch Handler
  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const offsetX = clientX - rect.left;
    const percent = Math.min(Math.max((offsetX / rect.width) * 100, 0), 100);
    setSliderPosition(percent);
  };

  const garmentImg =
    product.images?.[0]?.url ||
    product.variants?.[0]?.images?.[0] ||
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80';

  const availablePoses = currentJob?.generatedPoses && currentJob.generatedPoses.length > 0
    ? currentJob.generatedPoses
    : currentJob?.generatedImageReference
    ? [
        {
          poseId: 'pose_front_standing',
          poseName: 'Front Standing Classic',
          angle: '0° Frontal',
          description: 'Upright formal stance displaying full silhouette and lapel closure.',
          imageUrl: currentJob.generatedImageReference,
        },
      ]
    : [];

  const activePose = availablePoses[activePoseIndex] || availablePoses[0] || null;
  const generatedImg = activePose ? activePose.imageUrl : (currentJob?.generatedImageReference || null);
  const isFallback = currentJob?.isFallback;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      {/* Toast Notification */}
      {statusToast && (
        <div className="fixed top-6 right-6 z-50 bg-[#1A1A2E] text-white px-4 py-2.5 rounded-xl border border-[#E8C547] text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-[#E8C547]" />
          <span>{statusToast}</span>
          <button onClick={() => setStatusToast(null)} className="ml-2 text-gray-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Main Studio Modal Box */}
      <div
        className={`bg-white rounded-3xl border border-[#E8E8E4] shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
          isFullScreen ? 'w-full h-full rounded-none' : 'w-full max-w-7xl max-h-[92vh]'
        }`}
      >
        {/* Top Header Bar */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[#E8E8E4] flex flex-wrap sm:flex-nowrap items-center justify-between bg-white shrink-0 z-10 gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center font-bold shadow-sm shrink-0">
              <Sparkles className="w-4 h-4 text-[#E8C547]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#1A1A2E] tracking-tight truncate">
                  NEXUS AI FIT STUDIO
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#E8C547]/20 text-[#1A1A2E] border border-[#E8C547]/40 uppercase tracking-wider shrink-0">
                  Phase 17
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-gray-500 truncate">
                Photorealistic neural fitting with identity preservation & fabric contouring
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Prime Membership or Quota Meter */}
            {quota.isPrime ? (
              <span className="px-2.5 sm:px-3 py-1 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-[#1A1A2E] text-[10px] sm:text-[11px] font-black rounded-full flex items-center gap-1.5 shadow-sm border border-amber-600/30">
                <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 fill-[#1A1A2E]" />
                <span className="hidden sm:inline">PRIME MEMBER &bull; UNLIMITED VIRTUAL TRY-ON</span>
                <span className="sm:hidden">PRIME &bull; UNLIMITED</span>
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold border flex items-center gap-1.5 ${
                    quota.remainingCredits > 0
                      ? 'bg-[#1A1A2E] text-[#E8C547] border-[#E8C547]/40'
                      : 'bg-red-50 text-red-700 border-red-300'
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-[#E8C547]" />
                  <span>{quota.remainingCredits} / 10 Free Uses</span>
                </span>
                {quota.remainingCredits <= 3 && (
                  <button
                    onClick={handleUpgradePrime}
                    disabled={upgradingPrime}
                    className="text-[10px] sm:text-[11px] text-[#1A1A2E] bg-[#E8C547] hover:bg-amber-400 px-2.5 sm:px-3 py-1 rounded-full font-bold transition shadow-sm"
                  >
                    {upgradingPrime ? 'Activating...' : 'Upgrade'}
                  </button>
                )}
              </div>
            )}

            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-1.5 sm:p-2 text-gray-400 hover:text-black rounded-lg hover:bg-gray-100 transition hidden sm:inline-flex"
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen Preview'}
            >
              {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 text-gray-400 hover:text-black rounded-lg hover:bg-gray-100 transition"
              title="Close Fit Studio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3-Panel Editorial Studio Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto">
          {/* ============================================================ */}
          {/* LEFT PANEL: Photo Upload & Privacy Guidance (3 Cols)          */}
          {/* ============================================================ */}
          <div className="lg:col-span-3 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-[#E8E8E4] bg-[#FAFAF8] space-y-4 sm:space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E]">
                  1. Your Photograph
                </span>
                {personImage && (
                  <button
                    onClick={handleDeletePhoto}
                    className="text-[11px] text-red-600 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete Photo</span>
                  </button>
                )}
              </div>

              {/* Upload Dropzone / Preview */}
              {!personImage ? (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 aspect-[3/4] ${
                    dragActive
                      ? 'border-[#1A1A2E] bg-white shadow-md'
                      : 'border-gray-300 hover:border-[#1A1A2E] bg-white'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileUpload(e.target.files[0]);
                      }
                    }}
                  />
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#1A1A2E] block">Click to Upload Photo</span>
                    <span className="text-[11px] text-gray-400 block mt-0.5">or drag and drop</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono">JPEG, PNG, WebP &bull; Max 10MB</span>
                </div>
              ) : (
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#E8E8E4] shadow-sm group">
                  <img src={personImage} alt="Uploaded customer" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-white text-xs font-bold rounded-lg shadow hover:bg-gray-100 text-[#1A1A2E]"
                    >
                      Replace
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFileUpload(e.target.files[0]);
                        }
                      }}
                    />
                  </div>
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur text-white text-[10px] rounded-md font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-[#E8C547]" />
                    <span>Pose Registered</span>
                  </div>
                </div>
              )}

              {/* Error Callout */}
              {uploadError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-[11px] text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{uploadError}</span>
                </div>
              )}

              {/* Photography Guidance */}
              <div className="p-3.5 bg-white rounded-xl border border-[#E8E8E4] text-[11px] text-gray-600 space-y-1.5">
                <span className="font-bold text-[#1A1A2E] block flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#1A1A2E]" /> Photography Guidance
                </span>
                <p>&bull; Front-facing pose with arms relaxed</p>
                <p>&bull; Good lighting without heavy backlight</p>
                <p>&bull; Fitted clothing works best for boundary detection</p>
                <p>&bull; Avoid group shots or heavy angle crops</p>
              </div>
            </div>

            {/* Privacy Consent Checkbox */}
            <div className="pt-4 border-t border-gray-200">
              <label className="flex items-start gap-2 cursor-pointer text-[10px] text-gray-500 leading-snug">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="rounded border-gray-300 text-[#1A1A2E] focus:ring-0 mt-0.5"
                />
                <span>
                  I consent to processing my photo solely for virtual try-on. Photographs remain strictly private
                  and automatically purge after 7 days.
                </span>
              </label>
              <div className="flex items-center gap-1 text-[10px] text-emerald-700 font-bold mt-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>GDPR Compliant &bull; Zero Biometric Tracking</span>
              </div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* CENTER PANEL: Before / After Comparison & Generation View (6 Cols) */}
          {/* ============================================================ */}
          <div className="lg:col-span-6 p-6 flex flex-col justify-between items-center bg-[#F4F4F0]/50 relative min-h-[520px]">
            {/* Top Badge Indicators */}
            <div className="w-full flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#1A1A2E] uppercase tracking-wider">
                  2. Neural Fit Comparison
                </span>
                {isFallback && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    Standard Preview Mode
                  </span>
                )}
              </div>

              {generatedImg && (
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <button
                    onClick={() => setZoomLevel((z) => (z === 1 ? 1.5 : 1))}
                    className="p-1.5 rounded-lg bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 text-xs font-bold flex items-center gap-1 shadow-sm"
                  >
                    <span>{zoomLevel === 1 ? 'Zoom 1.5x' : 'Reset Zoom'}</span>
                  </button>
                  <span className="text-[11px] font-mono">Slide to Compare</span>
                </div>
              )}
            </div>

            {/* Interactive Canvas Area */}
            <div className="w-full flex-1 flex items-center justify-center">
              {isGenerating ? (
                /* Honest 6-Stage Progress Display */
                <div className="w-full max-w-md p-8 bg-white rounded-3xl border border-[#E8E8E4] shadow-xl text-center space-y-6 animate-pulse">
                  <div className="w-16 h-16 rounded-full bg-[#1A1A2E] text-[#E8C547] mx-auto flex items-center justify-center font-bold shadow-lg">
                    <Sparkles className="w-8 h-8 animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">
                      {currentJob?.stageMessage || 'Synthesizing your look...'}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Stage {currentJob?.stageIndex || 1} of 6 &bull; Preserving facial identity & pose
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#1A1A2E] h-full transition-all duration-500"
                      style={{ width: `${((currentJob?.stageIndex || 1) / 6) * 100}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-400 font-mono">
                    <span className={currentJob?.stageIndex && currentJob.stageIndex >= 2 ? 'text-[#1A1A2E] font-bold' : ''}>
                      ✓ Pose Map
                    </span>
                    <span className={currentJob?.stageIndex && currentJob.stageIndex >= 4 ? 'text-[#1A1A2E] font-bold' : ''}>
                      ✓ Garment Warp
                    </span>
                    <span className={currentJob?.stageIndex && currentJob.stageIndex >= 5 ? 'text-[#1A1A2E] font-bold' : ''}>
                      ✓ Light Render
                    </span>
                  </div>
                </div>
              ) : generatedImg && personImage ? (
                /* Split Before/After Comparison Slider with Pixel-Perfect ClipPath */
                <div
                  ref={containerRef}
                  onMouseMove={(e) => e.buttons === 1 && handleSliderMove(e)}
                  onTouchMove={handleSliderMove}
                  onClick={handleSliderMove}
                  className="relative w-full max-w-md aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl select-none cursor-ew-resize border border-gray-300"
                  style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.2s ease-out' }}
                >
                  {/* Underneath Layer: AI Generated Drape */}
                  <img
                    src={generatedImg}
                    alt="Generated Try-On"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-lg text-[10px] font-bold text-white z-10 pointer-events-none flex items-center gap-1 shadow-md">
                    <Sparkles className="w-3 h-3 text-[#E8C547]" />
                    <span>AI FIT LOOK ({selectedSize})</span>
                  </div>

                  {/* Clipped Overlay: Original Customer Photograph */}
                  <img
                    src={personImage}
                    alt="Original customer photograph"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                  />
                  <div
                    className="absolute top-3 left-3 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-lg text-[10px] font-bold text-white z-10 pointer-events-none transition-opacity duration-200 shadow-md"
                    style={{ opacity: sliderPosition > 15 ? 1 : 0 }}
                  >
                    ORIGINAL PHOTO
                  </div>

                  {/* Vertical Dividing Line & Interactive Slider Handle */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.6)] z-20 pointer-events-none"
                    style={{ left: `${sliderPosition}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-[#1A1A2E] shadow-2xl flex items-center justify-center border-2 border-[#1A1A2E] text-xs font-bold">
                      <Sliders className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              ) : personImage ? (
                /* Person Ready, Awaiting Generation Click */
                <div className="text-center space-y-4 max-w-sm p-6 bg-white rounded-2xl border border-[#E8E8E4] shadow-sm">
                  <div className="aspect-[3/4] rounded-xl overflow-hidden border border-gray-200">
                    <img src={personImage} alt="Ready person" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#1A1A2E]">Photograph Ready</h4>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Select your size on the right and click "Generate My Look" to simulate realistic fit.
                    </p>
                  </div>
                </div>
              ) : (
                /* Empty Initial Placeholder */
                <div className="text-center space-y-3 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8E8E4] shadow-sm mx-auto flex items-center justify-center text-gray-400">
                    <Layers className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-serif text-base font-bold text-[#1A1A2E]">Interactive Fit Stage</h4>
                    <p className="text-xs text-gray-400 max-w-xs mt-1">
                      Upload your photograph in the left panel to begin your personalized AI fitting session.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Slider Position Indicator */}
            {generatedImg && (
              <div className="w-full flex items-center justify-between text-[11px] text-gray-500 pt-3">
                <span>◀ Original Photo ({Math.round(sliderPosition)}%)</span>
                <span className="font-semibold text-[#1A1A2E]">{activePose?.poseName || 'Front Standing'} ({activePose?.angle || '0° Front'})</span>
                <span>Generated Drape ({Math.round(100 - sliderPosition)}%) ▶</span>
              </div>
            )}

            {/* Multi-Pose Selection Bar (3 to 5 Perspectives) */}
            {availablePoses.length > 1 && (
              <div className="w-full mt-4 pt-3.5 border-t border-[#E8E8E4] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#1A1A2E] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" />
                      <span>Multi-Pose Studio</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1A1A2E] text-white">
                      {availablePoses.length} Poses Generated
                    </span>
                  </div>
                  {activePose && (
                    <span className="text-[11px] font-medium text-gray-500">
                      Viewing: <strong className="text-[#1A1A2E]">{activePose.poseName}</strong>
                    </span>
                  )}
                </div>

                {/* Horizontal Pose Selector Rail */}
                <div className="grid grid-cols-5 gap-2">
                  {availablePoses.map((p, pIdx) => {
                    const isSelected = (activePoseIndex === pIdx) || (!activePose && pIdx === 0);
                    return (
                      <button
                        key={p.poseId || pIdx}
                        onClick={() => setActivePoseIndex(pIdx)}
                        className={`relative p-1.5 rounded-xl border text-left transition flex flex-col gap-1 items-center bg-white ${
                          isSelected
                            ? 'border-[#1A1A2E] ring-2 ring-[#1A1A2E] shadow-sm'
                            : 'border-gray-200 hover:border-gray-400 opacity-80 hover:opacity-100'
                        }`}
                      >
                        <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-gray-100 relative">
                          <img src={p.imageUrl} alt={p.poseName} className="w-full h-full object-cover" />
                          <span className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/75 backdrop-blur text-[8px] font-bold text-white rounded">
                            {p.angle}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-[#1A1A2E] line-clamp-1 text-center w-full">
                          {p.poseName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ============================================================ */}
          {/* RIGHT PANEL: Garment Info, Controls & Sizing (3 Cols)          */}
          {/* ============================================================ */}
          <div className="lg:col-span-3 p-6 border-l border-[#E8E8E4] bg-white space-y-6 flex flex-col justify-between">
            <div className="space-y-5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A2E] block">
                3. Garment & Actions
              </span>

              {/* Garment Card */}
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 flex gap-3.5 items-center">
                <img
                  src={garmentImg}
                  alt={product.title}
                  className="w-16 h-20 rounded-xl object-cover bg-white border border-gray-200 shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block truncate">
                    {product.category?.name || 'Tailored Upper-Body'}
                  </span>
                  <h4 className="font-bold text-xs text-[#1A1A2E] leading-snug line-clamp-2">
                    {product.title}
                  </h4>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-bold text-sm text-[#1A1A2E]">
                      ₹{((product.price || 849900) / 100).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-700">SELECT SIZE</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1A1A2E]/5 text-[#1A1A2E] border border-gray-200">
                      {selectedSize === 'S' || selectedSize === '38'
                        ? 'Slim Fit'
                        : selectedSize === 'L' || selectedSize === 'XL' || selectedSize === '42'
                        ? 'Relaxed Drape'
                        : 'Classic Fit'}
                    </span>
                  </div>
                  <button
                    onClick={() => setShowSizeGuide(!showSizeGuide)}
                    className="text-[#1A1A2E] underline text-[11px] hover:text-[#E8C547] font-semibold"
                  >
                    Size Measurements
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['S', 'M', 'L', 'XL', '40', '42'].map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
                        selectedSize === sz
                          ? 'bg-[#1A1A2E] text-white border-[#1A1A2E] shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-black'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Guide Accordion */}
              {showSizeGuide && (
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-[11px] text-gray-600 space-y-1 animate-in fade-in">
                  <span className="font-bold text-[#1A1A2E] block">Sartorial Fit Guide</span>
                  <p>&bull; Size 40 / M: Chest 40", Shoulder 18.5", Length 30"</p>
                  <p>&bull; Size 42 / L: Chest 42", Shoulder 19", Length 30.5"</p>
                  <p className="text-[10px] text-gray-400 italic pt-1">
                    Note: Virtual try-on visualizes drape and styling. Please verify physical chest measurements.
                  </p>
                </div>
              )}

              {/* Prime Upgrade Card when free limit (10 uses) reached */}
              {!quota.canGenerate ? (
                <div className="p-4 bg-gradient-to-br from-[#1A1A2E] via-[#24243A] to-[#1A1A2E] text-white rounded-2xl border border-[#E8C547]/60 shadow-xl space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-black text-sm shadow">
                      👑
                    </div>
                    <div>
                      <h5 className="font-serif font-bold text-xs text-[#E8C547]">Free Try-On Limit Reached</h5>
                      <span className="text-[10px] text-gray-300">10 of 10 Free Sessions Used</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    You have enjoyed your 10 free AI Try-On sessions. Upgrade to <b>NEXUS Prime</b> for unlimited AI Virtual Try-On, 4K atelier rendering, and VIP concierge delivery.
                  </p>
                  <button
                    onClick={handleUpgradePrime}
                    disabled={upgradingPrime}
                    className="w-full py-3 bg-gradient-to-r from-[#E8C547] to-amber-400 hover:from-amber-400 hover:to-amber-500 text-[#1A1A2E] font-black rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 fill-[#1A1A2E]" />
                    <span>{upgradingPrime ? 'Activating NEXUS Prime...' : 'Upgrade to NEXUS Prime (Unlimited)'}</span>
                  </button>
                </div>
              ) : (
                /* Generate / Regenerate Action Buttons */
                <div className="space-y-2 pt-2">
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !personImage}
                    className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] font-bold rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-[#E8C547]" />
                    <span>{generatedImg ? 'Regenerate My Look' : 'Generate My Look'}</span>
                  </button>

                  {generatedImg && (
                    <div className="flex gap-2">
                      <button
                        onClick={handleAddToCartClick}
                        className="flex-1 py-3 bg-[#E8C547] hover:bg-amber-400 text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
                      >
                        <ShoppingBag className="w-4 h-4 text-[#1A1A2E]" />
                        <span>Add Size ({selectedSize}) to Bag</span>
                      </button>
                      <a
                        href={generatedImg}
                        download={`nexus-tryon-${activePose?.poseId || 'pose'}.jpg`}
                        className="p-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl text-xs transition flex items-center justify-center"
                        title="Download Active Pose Photo"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Multiple Garment Try-On Section */}
              {catalogProducts.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Try Another Garment with Same Photo:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {catalogProducts.slice(0, 3).map((alt) => (
                      <a
                        key={alt._id}
                        href={`/products/${alt.slug || alt._id}`}
                        className="group block p-1.5 rounded-xl border border-gray-200 hover:border-[#1A1A2E] transition bg-gray-50 text-center"
                        title={alt.title}
                      >
                        <img
                          src={alt.images?.[0]?.url || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c'}
                          alt={alt.title}
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                        <span className="text-[9px] font-bold text-gray-700 block truncate mt-1">
                          {alt.title}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Disclaimers */}
            <div className="pt-4 border-t border-gray-100 text-[10px] text-gray-400 leading-snug">
              <span>
                Protected under NEXUS Privacy Policy. Customer images are never utilized for AI model training
                without explicit authorization.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AiFitStudio;
export { isTryOnEligible as isProductEligibleForTryOn };

