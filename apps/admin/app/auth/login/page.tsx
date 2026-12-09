'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldCheck, ArrowRight, AlertCircle, KeyRound } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@demo.com');
  const [password, setPassword] = useState('Admin@123');
  const [mfaCode, setMfaCode] = useState('');
  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.success) {
        if (data.data.admin?.isMfaEnabled) {
          setStep('mfa');
        } else {
          router.push('/');
        }
      } else {
        setError(data.error?.message || 'Invalid admin credentials');
      }
    } catch {
      setError('Connection failure. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mfaCode.length === 6) {
        router.push('/');
      } else {
        setError('Please enter a valid 6-digit authenticator TOTP code.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white flex flex-col justify-between p-6">
      <header className="flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/nexus-logo.jpg"
            alt="NEXUS"
            className="h-9 w-auto rounded-lg object-contain"
          />
          <span className="text-[11px] font-bold tracking-widest text-gray-400 uppercase">OPS</span>
        </div>
        <span className="text-xs text-gray-400">Enterprise Administration Gateway</span>
      </header>

      <main className="max-w-md w-full mx-auto my-auto">
        <div className="bg-[#121224] p-8 rounded-3xl border border-[#2A2A42] shadow-2xl space-y-6">
          <div className="text-center space-y-1">
            <h1 className="font-serif text-2xl font-bold">Admin Console Sign In</h1>
            <p className="text-xs text-gray-400">Restricted to authorized operators with active MFA</p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800 rounded-xl text-xs text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* One-click Demo Credentials Picker */}
          <div className="p-3 bg-white/5 border border-white/10 rounded-2xl space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8C547] block text-center">
              One-Click Demo Account Picker
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('admin@demo.com', 'Admin@123')}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition ${
                  email === 'admin@demo.com'
                    ? 'bg-[#E8C547] text-[#1A1A2E] border-[#E8C547]'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                }`}
              >
                Admin (admin@demo.com)
              </button>
              <button
                type="button"
                onClick={() => fillDemo('superadmin@demo.com', 'SuperAdmin@123')}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition ${
                  email === 'superadmin@demo.com'
                    ? 'bg-[#E8C547] text-[#1A1A2E] border-[#E8C547]'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                }`}
              >
                Super Admin (superadmin@)
              </button>
            </div>
          </div>

          {step === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Operator Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-xs bg-[#1A1A2E] border border-[#2A2A42] rounded-xl text-white focus:outline-none focus:border-[#E8C547]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">Operator Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-xs bg-[#1A1A2E] border border-[#2A2A42] rounded-xl text-white focus:outline-none focus:border-[#E8C547]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2"
              >
                <span>{loading ? 'Verifying...' : 'Verify Credentials'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleMfaSubmit} className="space-y-4 animate-in fade-in">
              <div className="text-center space-y-1">
                <KeyRound className="w-8 h-8 text-[#E8C547] mx-auto mb-2" />
                <h3 className="text-sm font-bold">Two-Factor Authentication</h3>
                <p className="text-xs text-gray-400">Enter the 6-digit TOTP code from Google Authenticator</p>
              </div>

              <input
                type="text"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="123456"
                className="w-full py-3 text-center text-xl tracking-widest font-mono bg-[#1A1A2E] border border-[#2A2A42] rounded-xl text-white focus:outline-none focus:border-[#E8C547]"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#E8C547] hover:bg-[#D4A843] text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow-md"
              >
                Confirm & Unlock Workstation
              </button>
            </form>
          )}

          <div className="text-center pt-2 border-t border-[#2A2A42] text-[11px] text-gray-500 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Audit Logging Active &bull; IP & Timestamp Registered</span>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500">
        NEXUS Operations Command &bull; Internal Enterprise Tooling
      </footer>
    </div>
  );
}
