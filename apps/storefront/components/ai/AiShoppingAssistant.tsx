'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import {
  Sparkles,
  X,
  Send,
  Mic,
  MicOff,
  ShoppingBag,
  ExternalLink,
  ChevronDown,
  Bot,
  User,
} from 'lucide-react';

interface SuggestedProduct {
  id: string;
  title: string;
  price: number;
  image: string;
  slug: string;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  products?: SuggestedProduct[];
  time: string;
}

export function AiShoppingAssistant() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [chatMode, setChatMode] = useState<'shopping' | 'support'>('shopping');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportOrderNo, setSupportOrderNo] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Suppress AI assistant entirely on authentication, registration & recovery routes
  const isAuthRoute =
    pathname?.startsWith('/login') ||
    pathname?.startsWith('/signup') ||
    pathname?.startsWith('/register') ||
    pathname?.startsWith('/auth') ||
    pathname?.startsWith('/forgot-password') ||
    pathname?.startsWith('/reset-password') ||
    pathname?.startsWith('/verify-email');

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Greetings. I am your NEXUS Concierge AI. How can I assist with your styling, sizing, or live customer support today?',
      time: 'Just now',
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (isAuthRoute) {
    return null;
  }

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      if (chatMode === 'support') {
        const res = await fetch('/api/support/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: supportEmail || undefined,
            orderNumber: supportOrderNo || undefined,
            subject: text.slice(0, 60),
            category: 'Live Customer Support',
            message: text,
            source: 'ai_chat',
          }),
        });
        const data = await res.json();
        if (data.success && data.data) {
          const ticketBadge = data.data.ticketNumber ? `\n\n[Logged to Admin Desk: ${data.data.ticketNumber} • ${data.data.aiModelUsed || 'Open-Source LLM'}]` : '';
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              sender: 'ai',
              text: `${data.data.aiReply}${ticketBadge}`,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        } else {
          throw new Error('Support API unavailable');
        }
      } else {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text }),
        });
        const data = await res.json();

        if (data.success && data.data) {
          const aiMsg: Message = {
            id: data.data.id || (Date.now() + 1).toString(),
            sender: 'ai',
            text: data.data.content,
            products: data.data.suggestedProducts,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setMessages((prev) => [...prev, aiMsg]);
        } else {
          throw new Error('Failed to get AI recommendation');
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: 'I can assist you with our bespoke tailoring, pure cashmere knitwear, or leather accessories. What occasion are you shopping for?',
          time: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'ai',
          text: 'Voice speech recognition is supported in Chrome, Edge, and Safari browsers. Please type your query in the box below.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      return;
    }

    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
        handleSend(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.start();
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 bg-[#1A1A2E] text-white p-3.5 rounded-full shadow-2xl hover:scale-105 transition-all flex items-center gap-2 border border-[#E8C547]/40 group"
        title="Open AI Shopping Copilot"
      >
        <div className="w-8 h-8 rounded-full bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
          <Sparkles className="w-4 h-4 animate-spin-slow" />
        </div>
        <span className="text-xs font-bold tracking-wider hidden sm:inline pr-2 text-[#FAFAF8]">
          AI Concierge
        </span>
      </button>

      {/* Slide-Up Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-full sm:w-96 max-w-[calc(100vw-2rem)] h-[540px] bg-white rounded-3xl border border-[#E8E8E4] shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="bg-[#1A1A2E] text-white p-4 border-b border-[#2A2A42] space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold text-xs shadow">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-wide flex items-center gap-1.5">
                    <span>{chatMode === 'support' ? 'NEXUS Live Support' : 'NEXUS Copilot'}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-gray-300">
                    {chatMode === 'support'
                      ? 'Open-Source LLM • Saved to Admin Desk'
                      : 'Styling, Sizing & Sourcing AI'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-gray-400 hover:text-white rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Mode Switcher */}
            <div className="flex bg-white/10 p-1 rounded-xl text-[11px] font-bold">
              <button
                onClick={() => setChatMode('shopping')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  chatMode === 'shopping' ? 'bg-[#E8C547] text-[#1A1A2E] shadow-sm' : 'text-gray-300 hover:text-white'
                }`}
              >
                ✨ Shopping Concierge
              </button>
              <button
                onClick={() => setChatMode('support')}
                className={`flex-1 py-1.5 rounded-lg transition ${
                  chatMode === 'support' ? 'bg-[#E8C547] text-[#1A1A2E] shadow-sm' : 'text-gray-300 hover:text-white'
                }`}
              >
                🎧 Live Support
              </button>
            </div>
          </div>

          {/* Optional Customer Context Bar in Live Support Mode */}
          {chatMode === 'support' && (
            <div className="px-3 py-2 bg-[#FAFAF8] border-b border-[#E8E8E4] grid grid-cols-2 gap-2">
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                placeholder="Your email (optional)"
                className="px-2.5 py-1.5 text-[11px] bg-white border border-[#E8E8E4] rounded-lg focus:outline-none focus:border-[#1A1A2E]"
              />
              <input
                type="text"
                value={supportOrderNo}
                onChange={(e) => setSupportOrderNo(e.target.value)}
                placeholder="Order # (optional)"
                className="px-2.5 py-1.5 text-[11px] bg-white border border-[#E8E8E4] rounded-lg focus:outline-none focus:border-[#1A1A2E] font-mono"
              />
            </div>
          )}

          {/* Quick Prompt Pills */}
          <div className="p-2.5 bg-[#FAFAF8] border-b border-[#E8E8E4] flex gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap scrollbar-none">
            {chatMode === 'support' ? (
              <>
                <button
                  onClick={() => handleSend('Where is my order? Please check status.')}
                  className="px-2.5 py-1 bg-white border border-[#E8E8E4] rounded-full hover:border-black transition"
                >
                  📦 Track Order
                </button>
                <button
                  onClick={() => handleSend('I want to return or exchange my size.')}
                  className="px-2.5 py-1 bg-white border border-[#E8E8E4] rounded-full hover:border-black transition"
                >
                  🔄 30-Day Return
                </button>
                <button
                  onClick={() => handleSend('Do you offer complimentary sleeve alterations?')}
                  className="px-2.5 py-1 bg-white border border-[#E8E8E4] rounded-full hover:border-black transition"
                >
                  ✂️ Alterations
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleSend('Style a wedding reception suit')}
                  className="px-2.5 py-1 bg-white border border-[#E8E8E4] rounded-full hover:border-black transition"
                >
                  ✨ Wedding Suit
                </button>
                <button
                  onClick={() => handleSend('Show me pure cashmere sweaters')}
                  className="px-2.5 py-1 bg-white border border-[#E8E8E4] rounded-full hover:border-black transition"
                >
                  🧣 Cashmere Knitwear
                </button>
                <button
                  onClick={() => handleSend('What briefcase fits a 16-inch laptop?')}
                  className="px-2.5 py-1 bg-white border border-[#E8E8E4] rounded-full hover:border-black transition"
                >
                  💼 16" Laptop Bags
                </button>
              </>
            )}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-gray-50/50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-[#1A1A2E] text-white rounded-br-none shadow-sm'
                      : 'bg-white text-gray-800 border border-[#E8E8E4] rounded-bl-none shadow-sm'
                  }`}
                >
                  <p>{m.text}</p>

                  {/* Embedded Recommended Product Cards */}
                  {m.products && m.products.length > 0 && (
                    <div className="mt-3 space-y-2 pt-2 border-t border-gray-100">
                      {m.products.map((p) => (
                        <a
                          key={p.id}
                          href={`/products/${p.slug}`}
                          className="flex items-center gap-2.5 p-1.5 bg-gray-50 hover:bg-gray-100 rounded-xl transition border border-[#E8E8E4] block group"
                        >
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-10 h-12 object-cover rounded-lg"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-[11px] truncate text-[#1A1A2E] group-hover:text-[#E8C547]">
                              {p.title}
                            </h4>
                            <span className="text-[11px] font-bold text-[#1A1A2E]">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-black mr-1" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-gray-400 mt-1 px-1">{m.time}</span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-1.5 text-xs text-gray-400 p-2 bg-white rounded-xl w-24">
                <span className="w-1.5 h-1.5 bg-[#E8C547] rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-[#E8C547] rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-[#E8C547] rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-3 bg-white border-t border-[#E8E8E4]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2 bg-[#FAFAF8] border border-[#E8E8E4] rounded-2xl p-1.5 focus-within:border-[#1A1A2E] transition"
            >
              <input
                type="text"
                placeholder={isListening ? 'Listening to voice...' : 'Ask concierge anything...'}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 bg-transparent px-2.5 text-xs focus:outline-none text-[#1A1A2E]"
              />

              <button
                type="button"
                onClick={toggleVoice}
                className={`p-1.5 rounded-xl transition ${
                  isListening
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'text-gray-400 hover:text-black hover:bg-gray-200'
                }`}
                title="Voice Search"
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2 bg-[#1A1A2E] hover:bg-black text-[#E8C547] rounded-xl transition disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
