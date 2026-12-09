'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  RotateCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function CustomerSignupPage() {
  const router = useRouter();

  // Form Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Verification Pending Screen State
  const [verificationPending, setVerificationPending] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [directOtp, setDirectOtp] = useState<string | null>(null);
  const [directVerifyUrl, setDirectVerifyUrl] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // OTP backup input in pending screen
  const [otpCode, setOtpCode] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState('');

  // Password Strength Calculation
  const calculatePasswordStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    return score;
  };

  const passwordScore = calculatePasswordStrength(password);
  const passwordStrengthLabel = ['Weak', 'Fair', 'Good', 'Strong'][Math.max(0, passwordScore - 1)] || 'Weak';
  const passwordStrengthColor =
    passwordScore <= 1 ? 'bg-red-500' : passwordScore === 2 ? 'bg-amber-500' : passwordScore === 3 ? 'bg-blue-500' : 'bg-emerald-500';

  // Mask email for privacy (e.g. a***y@gmail.com)
  const maskEmail = (str: string) => {
    const [userPart, domain] = str.split('@');
    if (!domain) return str;
    if (userPart.length <= 2) return `${userPart}***@${domain}`;
    return `${userPart[0]}***${userPart[userPart.length - 1]}@${domain}`;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please provide your first and last name.');
      return;
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!termsAccepted) {
      setError('You must accept the terms of service and privacy policy.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || undefined,
          password,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setRegisteredEmail(email.trim().toLowerCase());
        if (data.data?.otp) {
          setDirectOtp(data.data.otp);
          setOtpCode(data.data.otp);
        }
        if (data.data?.verificationUrl) {
          setDirectVerifyUrl(data.data.verificationUrl);
        }
        setVerificationPending(true);
      } else {
        setError(data.error?.message || 'Registration failed. Please try again.');
      }
    } catch {
      setError('Network communication failure. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (resending || resendCooldown > 0) return;
    setResending(true);
    setResendStatus(null);
    setOtpError('');

    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: registeredEmail }),
      });

      const data = await res.json();

      if (data.success) {
        setResendStatus('A new verification email has been sent. Please check your inbox.');
        // Set 60-second cooldown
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
        setResendStatus(data.error?.message || 'Could not resend verification email.');
      }
    } catch {
      setResendStatus('Failed to communicate with email service.');
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length !== 6) {
      setOtpError('Please enter the 6-digit code sent to your email.');
      return;
    }

    setVerifyingOtp(true);
    setOtpError('');

    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: registeredEmail,
          otp: otpCode.trim(),
        }),
      });

      const data = await res.json();

      if (data.success) {
        router.push('/login?verified=true');
      } else {
        setOtpError(data.error?.message || 'Invalid or expired 6-digit verification code.');
      }
    } catch {
      setOtpError('Network error verifying code.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A] flex flex-col justify-between">
      {/* Header */}
      <header className="bg-white border-b border-[#E8E8E4] px-6 py-4 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold tracking-widest text-[#1A1A2E]">NEXUS</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8C547]"></span>
          </Link>
          <div className="text-xs font-semibold">
            <span className="text-gray-400 mr-2">Already have an account?</span>
            <Link href="/login" className="text-[#1A1A2E] hover:underline font-bold">
              Sign In
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-lg w-full mx-auto px-6 py-12 flex-1 flex items-center justify-center">
        {!verificationPending ? (
          /* ======================================================== */
          /* SIGNUP FORM                                              */
          /* ======================================================== */
          <div className="bg-white p-8 sm:p-10 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-6 w-full">
            <div className="text-center space-y-1.5">
              <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-bold bg-[#E8C547]/20 text-[#1A1A2E] uppercase tracking-wider">
                Luxury Sartorial Privé
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A2E]">Create an Account</h1>
              <p className="text-xs text-gray-500">
                Join NEXUS for AI Virtual Try-On, tailored drops, and order tracking
              </p>
            </div>

            {error && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4 text-xs">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">First Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Vikram"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Sharma"
                    className="w-full px-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vikram@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Phone Number (Optional)</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E] font-mono"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-gray-700">Password *</label>
                  {password && (
                    <span className="text-[10px] font-bold text-gray-500">
                      Strength: {passwordStrengthLabel}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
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

                {/* Password Strength Indicator */}
                {password.length > 0 && (
                  <div className="grid grid-cols-4 gap-1.5 mt-2">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 rounded-full transition-all ${
                          passwordScore >= step ? passwordStrengthColor : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="font-bold text-gray-700 block mb-1">Confirm Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat your password"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#FAFAF8] border border-[#E8E8E4] rounded-xl text-xs focus:outline-none focus:border-[#1A1A2E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-gray-400 hover:text-black absolute right-3 top-3"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-start gap-2 cursor-pointer pt-1 text-[11px] text-gray-600">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="rounded border-gray-300 text-[#1A1A2E] focus:ring-0 mt-0.5"
                />
                <span>
                  I agree to the{' '}
                  <Link href="/terms" className="underline font-bold text-[#1A1A2E]">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy-policy" className="underline font-bold text-[#1A1A2E]">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#1A1A2E] hover:bg-black text-[#E8C547] font-bold rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Creating Your Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account & Send Verification</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* ======================================================== */
          /* VERIFICATION PENDING SCREEN                              */
          /* ======================================================== */
          <div className="bg-white p-8 sm:p-10 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-6 w-full text-center animate-in fade-in">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-[#1A1A2E] mx-auto flex items-center justify-center shadow-sm">
              <Mail className="w-8 h-8 text-[#1A1A2E]" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                Action Required
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#1A1A2E]">
                One last step! Verify your email
              </h2>
              <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
                We dispatched an account activation link to{' '}
                <strong className="text-[#1A1A2E]">{maskEmail(registeredEmail)}</strong>.
                Click the verification button in the email to activate your account.
              </p>
            </div>

            {resendStatus && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 text-left flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{resendStatus}</span>
              </div>
            )}

            {/* Instant Developer / Pre-Delivery Activation Assistance */}
            {directOtp && (
              <div className="p-4 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-300 rounded-2xl text-left space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    Instant Verification Code
                  </span>
                  <span className="text-[10px] bg-amber-200/60 text-amber-900 px-2 py-0.5 rounded font-mono font-bold">
                    Sandbox / Direct
                  </span>
                </div>
                <p className="text-[11px] text-amber-900 leading-snug">
                  If your email provider delays delivery or spam-filters automated messages, you can verify immediately with this code:
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-xl font-black tracking-widest text-[#1A1A2E] bg-white px-3 py-1 rounded-lg border border-amber-300">
                    {directOtp}
                  </span>
                  {directVerifyUrl && (
                    <Link
                      href={directVerifyUrl}
                      className="px-3.5 py-1.5 bg-[#1A1A2E] text-[#E8C547] text-xs font-bold rounded-lg hover:bg-black transition shadow-sm flex items-center gap-1"
                    >
                      <span>1-Click Verify</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Alternative: Enter 6-Digit Code */}
            <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200 text-left space-y-3">
              <span className="text-xs font-bold text-gray-700 block">
                Have the 6-Digit Code from the Email?
              </span>

              {otpError && (
                <p className="text-[11px] text-red-600 font-semibold">{otpError}</p>
              )}

              <form onSubmit={handleVerifyOtpSubmit} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="px-4 py-2 bg-white border border-gray-300 rounded-xl font-mono text-center text-sm font-bold tracking-widest flex-1 focus:outline-none focus:border-[#1A1A2E]"
                />
                <button
                  type="submit"
                  disabled={verifyingOtp || otpCode.length !== 6}
                  className="px-4 py-2 bg-[#1A1A2E] text-white hover:bg-black rounded-xl text-xs font-bold transition disabled:opacity-50"
                >
                  {verifyingOtp ? 'Verifying...' : 'Verify Code'}
                </button>
              </form>
            </div>

            {/* Resend Action */}
            <div className="pt-2 space-y-3">
              <button
                onClick={handleResendVerification}
                disabled={resending || resendCooldown > 0}
                className="w-full py-3 bg-white border border-[#E8E8E4] hover:bg-gray-50 text-[#1A1A2E] font-bold rounded-xl text-xs transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                <span>
                  {resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : resending
                    ? 'Dispatching...'
                    : 'Resend Verification Email'}
                </span>
              </button>

              <div className="text-xs text-gray-400">
                Already clicked the link in your email?{' '}
                <Link href="/login" className="text-[#1A1A2E] font-bold hover:underline">
                  Proceed to Sign In →
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E8E8E4] py-4 px-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} NEXUS Luxury Tailoring. All rights reserved.
      </footer>
    </div>
  );
}
