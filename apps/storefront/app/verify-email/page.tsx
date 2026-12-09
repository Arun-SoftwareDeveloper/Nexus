'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  XCircle,
  RotateCw,
  Mail,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get('token') || '';
  const initialEmail = searchParams.get('email') || '';

  const [status, setStatus] = useState<'VALIDATING' | 'SUCCESS' | 'ALREADY_VERIFIED' | 'EXPIRED' | 'INVALID' | 'IDLE'>(
    token ? 'VALIDATING' : 'IDLE'
  );
  const [message, setMessage] = useState('');
  const [emailToResend, setEmailToResend] = useState(initialEmail);
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (token) {
      verifyToken(token);
    }
  }, [token]);

  const verifyToken = async (tok: string) => {
    setStatus('VALIDATING');
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: tok }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.data?.alreadyVerified) {
          setStatus('ALREADY_VERIFIED');
          setMessage(data.data.message || 'Your email address is already verified.');
        } else {
          setStatus('SUCCESS');
          setMessage(data.data?.message || 'Your email has been verified and your account is active!');
        }
      } else {
        const errMsg = data.error?.message || '';
        if (errMsg.toLowerCase().includes('expired')) {
          setStatus('EXPIRED');
          setMessage('This verification link has expired. Please request a new verification email.');
        } else {
          setStatus('INVALID');
          setMessage(errMsg || 'Invalid verification link. It may have already been used.');
        }
      }
    } catch {
      setStatus('INVALID');
      setMessage('Network error verifying token. Please check your internet connection.');
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailToResend.trim() || resending || resendCooldown > 0) return;

    setResending(true);
    setResendStatus(null);

    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToResend.trim().toLowerCase() }),
      });

      const data = await res.json();

      if (data.success) {
        setResendStatus('A new verification email has been dispatched. Please check your inbox.');
        setResendCooldown(60);
        const timer = setInterval(() => {
          setResendCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setResendStatus(data.error?.message || 'Could not send verification email.');
      }
    } catch {
      setResendStatus('Connection error. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-white p-8 sm:p-10 rounded-3xl border border-[#E8E8E4] shadow-sm max-w-md w-full text-center space-y-6">
      {/* 1. VALIDATING SPINNER */}
      {status === 'VALIDATING' && (
        <div className="space-y-4 py-8">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-200 text-[#1A1A2E] mx-auto flex items-center justify-center">
            <RotateCw className="w-8 h-8 animate-spin text-[#1A1A2E]" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">Activating Your Account...</h2>
            <p className="text-xs text-gray-500 mt-1">Verifying your secure cryptographic signature</p>
          </div>
        </div>
      )}

      {/* 2. SUCCESS SCREEN */}
      {status === 'SUCCESS' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center shadow-sm">
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Account Activated
            </span>
            <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">
              Email Verified Successfully!
            </h2>
            <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
              {message} You can now log in to access the full NEXUS luxury catalog, AI Fit Studio, and bespoke concierge services.
            </p>
          </div>

          <div className="pt-4">
            <Link
              href="/login"
              className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] font-bold rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2"
            >
              <span>Sign In to Your Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* 3. ALREADY VERIFIED */}
      {status === 'ALREADY_VERIFIED' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 mx-auto flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-blue-600" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">Already Verified</h2>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">{message}</p>
          </div>
          <div className="pt-4">
            <Link
              href="/login"
              className="w-full py-3.5 bg-[#1A1A2E] text-white hover:bg-black font-bold rounded-xl text-xs transition shadow flex items-center justify-center gap-2"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* 4. EXPIRED OR INVALID LINK */}
      {(status === 'EXPIRED' || status === 'INVALID' || status === 'IDLE') && (
        <div className="space-y-5 animate-in fade-in">
          <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-200 text-red-600 mx-auto flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>

          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">
              {status === 'EXPIRED' ? 'Verification Link Expired' : 'Verify Your Email'}
            </h2>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
              {message || 'Please enter your email address to receive a fresh verification link.'}
            </p>
          </div>

          {resendStatus && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 text-left flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{resendStatus}</span>
            </div>
          )}

          <form onSubmit={handleResend} className="space-y-3 text-left">
            <div>
              <label className="font-bold text-xs text-gray-700 block mb-1">Your Email Address</label>
              <input
                type="email"
                required
                value={emailToResend}
                onChange={(e) => setEmailToResend(e.target.value)}
                placeholder="client@domain.com"
                className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
              />
            </div>

            <button
              type="submit"
              disabled={resending || resendCooldown > 0}
              className="w-full py-3 bg-[#1A1A2E] hover:bg-black text-[#E8C547] font-bold rounded-xl text-xs transition shadow flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
              <span>
                {resendCooldown > 0
                  ? `Wait ${resendCooldown}s to Resend`
                  : resending
                  ? 'Sending...'
                  : 'Send New Verification Email'}
              </span>
            </button>
          </form>

          <div className="pt-2 text-xs text-gray-400">
            <Link href="/login" className="hover:underline font-bold text-gray-600">
              ← Return to Sign In
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">
            NEXUS<span className="text-[#E8C547]">.</span>
          </Link>
          <Link href="/login" className="text-xs font-semibold text-gray-500 hover:text-black">
            Sign In
          </Link>
        </div>
      </header>

      <main className="max-w-md w-full mx-auto px-6 py-12 flex-1 flex items-center justify-center">
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-gray-400">
              <RotateCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1A1A2E]" />
              <span>Loading verification system...</span>
            </div>
          }
        >
          <VerifyEmailContent />
        </Suspense>
      </main>

      <footer className="bg-white border-t border-[#E8E8E4] py-4 px-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} NEXUS Luxury Tailoring. All rights reserved.
      </footer>
    </div>
  );
}
