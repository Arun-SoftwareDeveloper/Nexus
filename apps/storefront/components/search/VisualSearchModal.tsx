'use client';

import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Sparkles, ArrowRight } from 'lucide-react';

interface VisualSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VisualSearchModal({ isOpen, onClose }: VisualSearchModalProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [matches, setMatches] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target?.result as string);
      runVisualSearch();
    };
    reader.readAsDataURL(file);
  };

  const runVisualSearch = () => {
    setAnalyzing(true);
    setMatches([]);
    // Simulate AI Vision embedding & vector search against catalog
    setTimeout(() => {
      setMatches([
        {
          id: 'prod_1',
          title: 'Double-Breasted Wool-Cashmere Blazer',
          category: "Men's Tailoring",
          price: 8499,
          similarity: '98.4% Match',
          colorMatch: 'Charcoal / Midnight Navy',
          image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=800',
          slug: 'double-breasted-wool-cashmere-blazer',
        },
        {
          id: 'prod_4',
          title: 'Tailored Pleated Trousers in Charcoal',
          category: "Men's Tailoring",
          price: 3799,
          similarity: '94.1% Match',
          colorMatch: 'Charcoal Melange',
          image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=800',
          slug: 'tailored-pleated-trousers',
        },
        {
          id: 'prod_2',
          title: 'Ribbed Merino Wool Oversized Turtleneck',
          category: "Women's Knitwear",
          price: 4999,
          similarity: '89.7% Match',
          colorMatch: 'Oatmeal Heather',
          image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800',
          slug: 'ribbed-merino-wool-turtleneck',
        },
      ]);
      setAnalyzing(false);
    }, 1200);
  };

  const reset = () => {
    setSelectedImage(null);
    setMatches([]);
    setAnalyzing(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E8E8E4] p-6 space-y-6 animate-in zoom-in-95">
        <div className="flex justify-between items-start border-b border-[#E8E8E4] pb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-[#1A1A2E] text-[#E8C547] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-[#1A1A2E]">Visual Product Search</h3>
              <p className="text-xs text-gray-500">Upload a runway photo, street style, or screenshot to match our artisan collection</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-black rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!selectedImage ? (
          <div className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#D4D4D0] hover:border-[#1A1A2E] rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer bg-[#FAFAF8] transition group"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />
              <div className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-gray-600 group-hover:scale-110 transition mb-3">
                <Upload className="w-6 h-6 text-[#1A1A2E]" />
              </div>
              <p className="text-sm font-bold text-[#1A1A2E]">Drop your image here or click to browse</p>
              <p className="text-xs text-gray-400 mt-1">Supports PNG, JPG, WebP up to 10MB</p>
            </div>

            {/* Quick Sample Presets */}
            <div className="pt-2">
              <span className="text-xs font-semibold text-gray-600 mb-2 block">
                Or try with a sample curated aesthetic:
              </span>
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    name: 'Tailored Sartorial Navy',
                    img: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=400',
                  },
                  {
                    name: 'Oversized Cashmere Knit',
                    img: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=400',
                  },
                  {
                    name: 'Pleated Charcoal Trousers',
                    img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=400',
                  },
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedImage(sample.img);
                      runVisualSearch();
                    }}
                    className="p-2 border border-[#E8E8E4] rounded-xl bg-[#FAFAF8] hover:bg-white hover:border-[#1A1A2E] transition text-left flex items-center gap-2.5 group"
                  >
                    <img
                      src={sample.img}
                      alt={sample.name}
                      className="w-10 h-10 object-cover rounded-lg shrink-0 group-hover:scale-105 transition"
                    />
                    <span className="text-[11px] font-semibold text-[#1A1A2E] leading-tight line-clamp-2">
                      {sample.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 bg-[#FAFAF8] rounded-2xl border border-[#E8E8E4]">
              <img src={selectedImage} alt="Uploaded source" className="w-20 h-20 object-cover rounded-xl border border-gray-200" />
              <div className="flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Uploaded Query</span>
                <p className="text-xs font-semibold text-[#1A1A2E] mt-0.5">Custom Reference Image</p>
                <button
                  onClick={reset}
                  className="mt-2 text-xs text-red-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <X className="w-3.5 h-3.5" /> Upload Different Image
                </button>
              </div>
            </div>

            {analyzing && (
              <div className="p-8 text-center space-y-3">
                <div className="w-10 h-10 border-4 border-[#1A1A2E] border-t-[#E8C547] rounded-full animate-spin mx-auto" />
                <p className="text-xs font-bold text-[#1A1A2E]">Analyzing visual embeddings, fabric weave & silhouette...</p>
              </div>
            )}

            {matches.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1A1A2E] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#E8C547]" /> Matching Garments in NEXUS Atelier
                  </span>
                  <span className="text-[11px] text-gray-500">{matches.length} closely aligned pieces</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {matches.map((item) => (
                    <a
                      key={item.id}
                      href={`/products/${item.slug}`}
                      className="group border border-[#E8E8E4] rounded-2xl p-3 bg-white hover:border-[#1A1A2E] hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 mb-2 relative">
                          <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition" />
                          <span className="absolute top-2 left-2 bg-[#1A1A2E] text-[#E8C547] text-[9px] font-bold px-2 py-0.5 rounded shadow">
                            {item.similarity}
                          </span>
                        </div>
                        <h4 className="font-serif text-xs font-bold text-[#1A1A2E] line-clamp-1">{item.title}</h4>
                        <p className="text-[10px] text-gray-500">{item.colorMatch}</p>
                      </div>
                      <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1A1A2E]">₹{item.price.toLocaleString('en-IN')}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#1A1A2E] group-hover:translate-x-0.5 transition" />
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
