'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ArrowRight, AlertCircle, Eye, EyeOff } from 'lucide-react';

export default function CustomerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('customer@demo.com');
  const [password, setPassword] = useState('Customer@123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = () => {
    setEmail('customer@demo.com');
    setPassword('Customer@123');
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.success) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', data.data.accessToken);
          localStorage.setItem('currentUser', JSON.stringify(data.data.user));
        }
        router.push('/account');
      } else {
        setError(data.error?.message || 'Invalid credentials');
      }
    } catch {
      setError('Connection failure. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</a>
          <span className="text-xs text-gray-500">Member Concierge</span>
        </div>
      </header>

      <main className="max-w-md w-full mx-auto px-6 py-12">
        <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-6">
          <div className="text-center space-y-1">
            <h1 className="font-serif text-2xl font-bold text-[#1A1A2E]">Client Sign In</h1>
            <p className="text-xs text-gray-500">Access your curated orders, address book, and private lookbook</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* One-click Demo Credentials Picker */}
          <div className="p-3 bg-[#F4F4F0] border border-[#E8E8E4] rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A2E] block">Demo Account</span>
              <span className="text-xs font-mono text-gray-600 block">customer@demo.com</span>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="px-3 py-1 bg-[#1A1A2E] text-white text-[11px] font-bold rounded-lg hover:bg-black transition"
            >
              Fill Demo
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. priya@example.com"
                  className="w-full pl-10 pr-4 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-gray-700">Password</label>
                <a href="/auth/forgot-password" className="text-[11px] text-[#E8C547] hover:underline font-semibold">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 text-xs bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl focus:outline-none focus:border-[#1A1A2E]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-2.5 text-gray-400 hover:text-black"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#1A1A2E] hover:bg-black text-white font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4 text-[#E8C547]" />
            </button>
          </form>

          <div className="text-center pt-2 border-t border-[#E8E8E4] text-xs text-gray-500">
            <span>New client? </span>
            <a href="/auth/register" className="font-semibold text-[#1A1A2E] underline">
              Create an account
            </a>
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-gray-400 border-t border-[#E8E8E4]">
        Secured with HttpOnly Cookies & 256-Bit Cryptographic Session Tokens
      </footer>
    </div>
  );
}
