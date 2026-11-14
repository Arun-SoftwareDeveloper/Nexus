'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Radio,
  Eye,
  Heart,
  ShoppingBag,
  Send,
  Sparkles,
  ExternalLink,
  ArrowLeft,
  Volume2,
} from 'lucide-react';

export default function LiveShoppingPage() {
  const [messages, setMessages] = useState([
    { id: '1', user: 'Ananya S.', text: 'Is the lapel half-canvas or full-canvas on this blazer?' },
    { id: '2', user: 'Host (Karan V.)', text: 'Half-canvas chest piece with Italian horsehair lining for natural drape!' },
    { id: '3', user: 'Vikram J.', text: 'Just ordered size 40 in Charcoal! Looks stunning.' },
    { id: '4', user: 'Rohan M.', text: 'Does it come with extra horn buttons?' },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [likes, setLikes] = useState(1480);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    setMessages((prev) => [...prev, { id: Date.now().toString(), user: 'You', text: inputMsg }]);
    setInputMsg('');
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white flex flex-col">
      {/* Top Header */}
      <header className="p-4 px-6 border-b border-[#2A2A42] flex justify-between items-center bg-[#121224]">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-serif text-xl font-bold tracking-widest text-white">
            NEXUS
          </Link>
          <span className="px-2.5 py-0.5 bg-red-600 text-white rounded-full text-[10px] font-bold tracking-wider uppercase flex items-center gap-1 animate-pulse">
            <Radio className="w-3 h-3" />
            <span>LIVE</span>
          </span>
          <span className="text-xs text-gray-400 hidden sm:inline">Winter Sartorial Runway & Trunk Show</span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-gray-300 bg-white/5 px-2.5 py-1 rounded-lg">
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>248 Watching</span>
          </span>
          <Link href="/products" className="text-gray-400 hover:text-white flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Exit Stream</span>
          </Link>
        </div>
      </header>

      {/* Main Broadcast Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Video Feed Simulation */}
        <div className="lg:col-span-2 flex flex-col space-y-4">
          <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border border-[#2A2A42] flex items-center justify-center group">
            {/* Live Model Stream Simulation Background */}
            <img
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=1280"
              alt="Live Runway Show"
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs font-semibold flex items-center gap-1.5 text-white">
                <Volume2 className="w-3.5 h-3.5 text-[#E8C547]" />
                <span>Audio Live &bull; Milano Studio</span>
              </span>
            </div>

            {/* Pinned Showcase Overlay Card */}
            <div className="absolute bottom-4 left-4 right-4 bg-[#121224]/90 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=200"
                  alt="Featured Product"
                  className="w-12 h-14 object-cover rounded-xl"
                />
                <div>
                  <span className="text-[10px] text-[#E8C547] font-bold uppercase tracking-wider block">Currently Featuring</span>
                  <h4 className="font-bold text-sm text-white">Double-Breasted Wool-Cashmere Blazer</h4>
                  <span className="text-xs font-bold text-gray-200">₹8,499 (Live Drop Exclusive)</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLikes((l) => l + 1)}
                  className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition text-pink-400 flex items-center gap-1 text-xs font-bold"
                >
                  <Heart className="w-4 h-4 fill-pink-400" />
                  <span>{likes}</span>
                </button>
                <Link
                  href="/products/double-breasted-wool-cashmere-blazer"
                  className="px-4 py-2.5 bg-[#E8C547] hover:bg-white text-[#1A1A2E] font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Quick Buy</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Community Chat */}
        <div className="bg-[#121224] rounded-3xl border border-[#2A2A42] flex flex-col h-[520px] shadow-xl overflow-hidden">
          <div className="p-4 border-b border-[#2A2A42] flex justify-between items-center bg-[#0C0C18]">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gray-300">Live Community Chat</h3>
            <span className="text-[10px] text-emerald-400 font-mono">Real-time Stream</span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
            {messages.map((m) => (
              <div key={m.id} className="bg-white/5 p-2.5 rounded-xl border border-white/5">
                <span className="font-bold text-[#E8C547] block text-[11px]">{m.user}</span>
                <p className="text-gray-300 mt-0.5">{m.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-3 bg-[#0C0C18] border-t border-[#2A2A42] flex gap-2">
            <input
              type="text"
              placeholder="Ask the runway stylist..."
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              className="flex-1 bg-[#1A1A2E] border border-[#2A2A42] px-3 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-[#E8C547]"
            />
            <button
              type="submit"
              className="p-2 bg-[#E8C547] hover:bg-white text-[#1A1A2E] rounded-xl font-bold transition"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
