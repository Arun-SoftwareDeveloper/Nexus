'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCw,
  Sparkles,
  Info,
} from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Unverified Account Banner State
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Check if redirected after successful email verification
  const isVerifiedParam = searchParams.get('verified') === 'true';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setUnverifiedEmail(null);
    setResendSuccess(false);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json();

      if (data.success && data.data?.accessToken) {
        localStorage.setItem('accessToken', data.data.accessToken);
        localStorage.setItem('currentUser', JSON.stringify(data.data.user));
        localStorage.setItem('nexus_token', data.data.accessToken);
        localStorage.setItem('nexus_user', JSON.stringify(data.data.user));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('auth-change'));
        }
        const redirect = searchParams.get('redirect') || '/account';
        router.push(redirect);
      } else if (data.requiresVerification) {
        // Unverified email handler
        setUnverifiedEmail(data.email || email);
        setError(data.error?.message || 'Your email address has not been verified yet. Please check your inbox to activate your account.');
      } else {
        setError(data.error?.message || 'Invalid email or password.');
      }
    } catch {
      setError('Connection failure. Please check your network and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendFromLogin = async () => {
    if (!unverifiedEmail || resending) return;
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: unverifiedEmail }),
      });
      const data = await res.json();
      if (data.success) {
        setResendSuccess(true);
      }
    } catch {
      console.warn('Failed to resend from login banner');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-white p-8 sm:p-10 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-6 w-full max-w-md">
      <div className="text-center space-y-1.5">
        <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-bold bg-[#E8C547]/20 text-[#1A1A2E] uppercase tracking-wider">
          Client Authentication
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A2E]">Sign In</h1>
        <p className="text-xs text-gray-500">Access your saved bespoke measurements, orders, and AI try-on history</p>
      </div>

      {/* Success banner if redirected from successful verification */}
      {isVerifiedParam && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
          <span>Your email has been verified! You may now sign in to your account.</span>
        </div>
      )}

      {/* Unverified Account Banner */}
      {unverifiedEmail ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-2.5 animate-in fade-in">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <div>
              <span className="font-bold block">Verification Required</span>
              <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">
                Your email address has not been verified yet. Please check your inbox to activate your account.
              </p>
            </div>
          </div>

          {resendSuccess ? (
            <p className="text-[11px] font-bold text-emerald-700">
              ✓ Fresh verification email dispatched. Please check your inbox!
            </p>
          ) : (
            <button
              onClick={handleResendFromLogin}
              disabled={resending}
              className="px-3 py-1.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] text-[11px] font-bold rounded-lg transition shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              <RotateCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
              <span>{resending ? 'Sending...' : 'Resend Verification Email'}</span>
            </button>
          )}
        </div>
      ) : error ? (
        <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleLogin} className="space-y-4 text-xs">
        <div>
          <label className="font-bold text-gray-700 block mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@domain.com"
              className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="font-bold text-gray-700">Password</label>
            <Link href="/forgot-password" className="text-[11px] text-gray-500 hover:text-black underline">
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your secret password"
              className="w-full pl-10 pr-10 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-black absolute right-3 top-3"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer text-[11px] text-gray-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-gray-300 text-[#1A1A2E] focus:ring-0"
            />
            <span>Remember this device</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] font-bold rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <RotateCw className="w-4 h-4 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <>
              <span>Sign In to Account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center text-xs text-gray-400 pt-2 border-t border-gray-100">
        Don&apos;t have an account yet?{' '}
        <Link href="/signup" className="text-[#1A1A2E] font-bold hover:underline">
          Create Account
        </Link>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">
            NEXUS<span className="text-[#E8C547]">.</span>
          </Link>
          <Link href="/signup" className="text-xs font-semibold text-gray-500 hover:text-black">
            Register
          </Link>
        </div>
      </header>

      <main className="max-w-md w-full mx-auto px-6 py-12 flex-1 flex items-center justify-center">
        <Suspense fallback={<div className="text-xs text-gray-400">Loading sign in...</div>}>
          <LoginContent />
        </Suspense>
      </main>

      <footer className="bg-white border-t border-[#E8E8E4] py-4 px-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} NEXUS Luxury Tailoring. All rights reserved.
      </footer>
    </div>
  );
}
