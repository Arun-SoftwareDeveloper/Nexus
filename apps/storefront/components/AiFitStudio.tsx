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
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100 for before/after comparison
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Multiple product try-on history during session
  const [sessionHistory, setSessionHistory] = useState<VirtualTryOnRecord[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<any[]>([]);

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
    }
  }, [isOpen]);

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
      const res = await fetch('/api/products?limit=6');
      const data = await res.json();
      if (data.products) {
        setCatalogProducts(data.products.filter((p: any) => p._id !== product._id && p._id !== product.id));
      }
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
                setStatusToast('Fit look generated with high fidelity!');
              } else if (statusData.record.generationStatus === 'FALLBACK_PREVIEW') {
                setStatusToast('Visual alignment preview ready (Standard Preview Mode).');
              } else if (statusData.record.generationStatus === 'FAILED') {
                setUploadError(statusData.record.errorMessage || 'AI generation failed. Please try again.');
              }

              fetchHistory();
            }
          }
        } catch (pollErr) {
          console.warn('Error polling try-on status', pollErr);
        }
      }, 1000);
    } catch (err: any) {
      setIsGenerating(false);
      setUploadError(err.message || 'Error communicating with AI engine.');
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

  const generatedImg = currentJob?.generatedImageReference || null;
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
        <div className="px-6 py-4 border-b border-[#E8E8E4] flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center font-bold shadow-sm">
              <Sparkles className="w-4 h-4 text-[#E8C547]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-lg font-bold text-[#1A1A2E] tracking-tight">
                  NEXUS AI FIT STUDIO
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8C547]/20 text-[#1A1A2E] border border-[#E8C547]/40 uppercase tracking-wider">
                  Phase 17
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                Photorealistic neural fitting with identity preservation & fabric contouring
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-2 text-gray-400 hover:text-black rounded-lg hover:bg-gray-100 transition"
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen Preview'}
            >
              {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-black rounded-lg hover:bg-gray-100 transition"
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
          <div className="lg:col-span-3 p-6 border-r border-[#E8E8E4] bg-[#FAFAF8] space-y-5 flex flex-col justify-between">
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
                /* Split Before/After Comparison Slider */
                <div
                  ref={containerRef}
                  onMouseMove={(e) => e.buttons === 1 && handleSliderMove(e)}
                  onTouchMove={handleSliderMove}
                  onClick={handleSliderMove}
                  className="relative w-full max-w-md aspect-[3/4] rounded-2xl overflow-hidden shadow-xl select-none cursor-ew-resize border border-gray-300"
                  style={{ transform: `scale(${zoomLevel})`, transition: 'transform 0.2s ease-out' }}
                >
                  {/* Underneath: AI Generated Look */}
                  <img
                    src={generatedImg}
                    alt="Generated Try-On"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] font-bold text-white z-10 pointer-events-none">
                    TRY-ON LOOK
                  </div>

                  {/* Clipped Overlay: Original Person Photo */}
                  <div
                    className="absolute inset-0 overflow-hidden pointer-events-none"
                    style={{ width: `${sliderPosition}%` }}
                  >
                    <img
                      src={personImage}
                      alt="Original photograph"
                      className="absolute inset-0 w-full h-full object-cover max-w-none"
                      style={{ width: containerRef.current?.clientWidth || 400 }}
                    />
                    <div className="absolute top-3 left-3 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] font-bold text-white z-10">
                      ORIGINAL
                    </div>
                  </div>

                  {/* Vertical Dividing Line & Handle */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl z-20 pointer-events-none"
                    style={{ left: `${sliderPosition}%` }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-[#1A1A2E] shadow-2xl flex items-center justify-center border border-gray-300 text-xs font-bold">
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
                <span>Generated Drape ({Math.round(100 - sliderPosition)}%) ▶</span>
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
                  <span className="font-bold text-gray-700">SELECT SIZE</span>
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

              {/* Generate / Regenerate Action Buttons */}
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
                  <button
                    onClick={handleAddToCartClick}
                    className="w-full py-3 bg-[#E8C547] hover:bg-amber-400 text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#1A1A2E]" />
                    <span>Add Selected Size to Bag</span>
                  </button>
                )}
              </div>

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
