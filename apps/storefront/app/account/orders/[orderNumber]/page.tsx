'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Truck,
  Package,
  Printer,
  ArrowLeft,
  RotateCcw,
  Star,
  AlertCircle,
  HelpCircle,
  Send,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import StoreHeader from '@/components/navigation/StoreHeader';
import StoreFooter from '@/components/navigation/StoreFooter';

export default function OrderTrackingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = (params?.orderNumber as string) || '';

  const [loading, setLoading] = useState(true);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Delivery Feedback State
  const [rating, setRating] = useState(5);
  const [timeliness, setTimeliness] = useState(5);
  const [packageCondition, setPackageCondition] = useState<'intact' | 'minor_damage' | 'severely_damaged'>('intact');
  const [courierBehavior, setCourierBehavior] = useState<'polite' | 'average' | 'unprofessional'>('polite');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Delivery Issue State
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueType, setIssueType] = useState('delayed_delivery');
  const [issueDesc, setIssueDesc] = useState('');
  const [submittingIssue, setSubmittingIssue] = useState(false);
  const [issueSuccess, setIssueSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!orderNumber) return;

    const fetchTracking = async () => {
      try {
        setLoading(true);
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        const headers: Record<string, string> = {};
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch(`/api/account/orders/${orderNumber}/tracking`, {
          headers,
          credentials: 'include',
        });

        if (res.status === 401) {
          router.push(`/auth/login?redirect=/account/orders/${orderNumber}`);
          return;
        }

        const data = await res.json();
        if (data.success && data.data) {
          setTrackingData(data.data);
        } else {
          setError(data.error?.message || 'Unable to retrieve tracking details.');
        }
      } catch (err: any) {
        setError(err.message || 'Network error retrieving tracking.');
      } finally {
        setLoading(false);
      }
    };

    fetchTracking();
  }, [orderNumber, router]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/account/orders/${orderNumber}/delivery-feedback`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          rating,
          timelinessScore: timeliness,
          packageCondition,
          courierBehavior,
          comments: feedbackComment,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setFeedbackSubmitted(true);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleReportIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingIssue(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`/api/account/orders/${orderNumber}/delivery-issues`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          issueType,
          description: issueDesc,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIssueSuccess(`Issue ticket #${data.data.ticketNumber} registered. Our logistics concierge is on it.`);
        setTimeout(() => setShowIssueModal(false), 2000);
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmittingIssue(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#1A1A1A]">
      <StoreHeader />

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <a
                href="/account/orders"
                className="text-xs font-semibold text-gray-500 hover:text-black flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Order History</span>
              </a>
              <span className="text-gray-300">&bull;</span>
              <span className="text-xs font-bold text-gray-500 font-mono">{orderNumber}</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-[#1A1A2E]">Live Shipment Tracking</h1>
            <p className="text-xs text-gray-500 mt-1">
              Real-time delivery milestones, courier details, and proof of dispatch
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowIssueModal(true)}
              className="px-4 py-2 bg-white border border-[#E8E8E4] rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition flex items-center gap-1.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Report Delivery Issue</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-white border border-[#E8E8E4] rounded-xl text-xs font-semibold hover:bg-gray-50 transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Tax Invoice</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white p-16 rounded-3xl border border-[#E8E8E4] text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#1A1A2E] mx-auto" />
            <p className="text-xs text-gray-500">Querying real-time carrier telemetry...</p>
          </div>
        ) : error ? (
          <div className="bg-white p-12 rounded-3xl border border-red-200 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Tracking Unavailable</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Courier Carrier Summary Card */}
            <div className="bg-[#1A1A2E] text-white p-6 rounded-3xl shadow-lg flex flex-wrap justify-between items-center gap-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#E8C547]">
                  Assigned Logistics Partner
                </span>
                <h3 className="font-serif text-xl font-bold">{trackingData?.courierName || 'Shiprocket Logistics'}</h3>
                <span className="text-xs text-gray-300 font-mono block">
                  AWB Tracking ID: {trackingData?.awbCode}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-gray-400 block uppercase">Estimated Delivery</span>
                <span className="font-serif text-lg font-bold text-white">
                  {trackingData?.estimatedDeliveryDate
                    ? new Date(trackingData.estimatedDeliveryDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : trackingData?.estimatedDelivery || '2-3 Business Days'}
                </span>
                <span className="text-[10px] text-emerald-400 block mt-0.5">On Schedule</span>
              </div>
            </div>

            {/* Milestones Stepper */}
            <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-6">
              <h2 className="font-serif text-lg font-bold text-[#1A1A2E]">Fulfillment Timeline</h2>

              <div className="space-y-8 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-gray-200">
                {(trackingData?.milestones || [
                  { label: 'Order Confirmed', completed: true, description: 'Payment verified and order allocated to fulfillment.' },
                  { label: 'Packed & Dispatched', completed: true, description: 'Luxury garment boxed and labeled with carrier AWB.' },
                  { label: 'In Transit', completed: true, description: 'Linehaul transit to destination city gateway.' },
                  { label: 'Out for Delivery', completed: false, description: 'With courier associate for delivery to doorstep.' },
                  { label: 'Delivered', completed: false, description: 'Physical handover confirmed with digital signature.' },
                ]).map((step: any, idx: number) => (
                  <div key={idx} className="relative flex items-start gap-5">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 z-10 ${
                        step.completed
                          ? 'bg-[#1A1A2E] text-white ring-4 ring-[#FAFAF8]'
                          : 'bg-white border-2 border-gray-300 text-gray-400 ring-4 ring-[#FAFAF8]'
                      }`}
                    >
                      {step.completed ? <CheckCircle2 className="w-4 h-4 text-[#E8C547]" /> : idx + 1}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <span className={`text-xs font-bold block ${step.completed ? 'text-[#1A1A2E]' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                      <p className="text-[11px] text-gray-500 leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Post-Delivery Feedback Form */}
            <div className="bg-white p-8 rounded-3xl border border-[#E8E8E4] shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-[#E8E8E4]">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#1A1A2E]">Delivery Experience Feedback</h3>
                  <p className="text-xs text-gray-500">
                    Help us rate courier timeliness, package condition, and associate professionalism
                  </p>
                </div>
                {feedbackSubmitted && (
                  <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full">
                    Feedback Saved
                  </span>
                )}
              </div>

              {feedbackSubmitted ? (
                <div className="p-4 bg-emerald-50 text-emerald-800 rounded-2xl text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Your verified delivery review has been submitted to logistics intelligence.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Overall Delivery Rating (1-5)</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className={`p-2 rounded-xl border flex items-center justify-center transition ${
                              rating >= star ? 'bg-[#1A1A2E] text-[#E8C547]' : 'bg-gray-50 text-gray-400'
                            }`}
                          >
                            <Star className="w-4 h-4 fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-600 font-semibold mb-1">Package Condition</label>
                      <select
                        value={packageCondition}
                        onChange={(e) => setPackageCondition(e.target.value as any)}
                        className="w-full px-3 py-2 border rounded-xl bg-white"
                      >
                        <option value="intact">Pristine / Intact Condition</option>
                        <option value="minor_damage">Minor Outer Box Scuff</option>
                        <option value="severely_damaged">Damaged Box / Opened</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">Courier Associate Behavior</label>
                    <div className="flex gap-3">
                      {(['polite', 'average', 'unprofessional'] as const).map((b) => (
                        <label key={b} className="flex items-center gap-1.5 cursor-pointer capitalize">
                          <input
                            type="radio"
                            name="courierBehavior"
                            checked={courierBehavior === b}
                            onChange={() => setCourierBehavior(b)}
                          />
                          <span>{b}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-600 font-semibold mb-1">Additional Feedback</label>
                    <input
                      type="text"
                      placeholder="e.g. Prompt delivery, polite driver, or gate delivery instructions followed."
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      className="w-full px-3 py-2 border rounded-xl"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="px-6 py-2.5 bg-[#1A1A2E] text-white font-bold rounded-xl hover:bg-black transition flex items-center gap-2"
                  >
                    {submittingFeedback && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit Delivery Rating</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      {/* REPORT ISSUE MODAL */}
      {showIssueModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95">
            <h3 className="font-serif text-lg font-bold text-[#1A1A2E]">Report Delivery Issue</h3>
            <p className="text-xs text-gray-500">
              Escalate delivery delays, damaged packaging, or courier exceptions directly to our logistics concierge.
            </p>

            {issueSuccess ? (
              <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-xs">{issueSuccess}</div>
            ) : (
              <form onSubmit={handleReportIssue} className="space-y-3 text-xs">
                <div>
                  <label className="block text-gray-600 font-semibold mb-1">Issue Category</label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl bg-white"
                  >
                    <option value="delayed_delivery">Delayed Past Estimated SLA</option>
                    <option value="fake_attempt">Marked Failed Without Attempt</option>
                    <option value="damaged_parcel">Damaged Packaging / Tampered</option>
                    <option value="missing_items">Item Missing Inside Box</option>
                    <option value="rude_behavior">Associate Professionalism Concern</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-600 font-semibold mb-1">Details & Description</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe what occurred with your delivery..."
                    value={issueDesc}
                    onChange={(e) => setIssueDesc(e.target.value)}
                    className="w-full px-3 py-2 border rounded-xl"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={submittingIssue}
                    className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition flex items-center justify-center gap-2"
                  >
                    {submittingIssue && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Submit to Logistics Concierge</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowIssueModal(false)}
                    className="px-4 py-2.5 border rounded-xl text-gray-500 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <StoreFooter />
    </div>
  );
}
