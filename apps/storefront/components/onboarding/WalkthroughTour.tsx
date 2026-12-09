'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Star,
  ExternalLink,
} from 'lucide-react';
import { STOREFRONT_10_STEPS, TourStep } from '../../../../packages/services/src/modules/onboarding.data';

interface WalkthroughTourProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenVideo?: () => void;
}

export function WalkthroughTour({ isOpen, onClose, onOpenVideo }: WalkthroughTourProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const getSessionId = () => {
    if (typeof window === 'undefined') return 'session_guest';
    let sid = localStorage.getItem('nexus_tour_session_id');
    if (!sid) {
      sid = `tour_sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      localStorage.setItem('nexus_tour_session_id', sid);
    }
    return sid;
  };

  useEffect(() => {
    if (isOpen) {
      // Sync initial step from API or localStorage
      const sid = getSessionId();
      fetch(`/api/onboarding/tour-progress?sessionId=${sid}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.progress) {
            const step = Math.max(1, Math.min(10, data.progress.currentStep || 1));
            setCurrentStepIndex(step - 1);
            if (data.progress.isCompleted) {
              setIsCompleted(true);
            }
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentStep: TourStep = STOREFRONT_10_STEPS[currentStepIndex] || STOREFRONT_10_STEPS[0];
  const progressPercent = Math.round(((currentStepIndex + 1) / STOREFRONT_10_STEPS.length) * 100);

  const handleNext = async () => {
    const sid = getSessionId();
    if (currentStepIndex < STOREFRONT_10_STEPS.length - 1) {
      const nextIndex = currentStepIndex + 1;
      setCurrentStepIndex(nextIndex);
      await fetch('/api/onboarding/tour-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, step: currentStep.step, action: 'NEXT' }),
      });
    } else {
      setIsCompleted(true);
      await fetch('/api/onboarding/tour-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, step: 10, action: 'COMPLETE' }),
      });
    }
  };

  const handlePrev = async () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1;
      setCurrentStepIndex(prevIndex);
      const sid = getSessionId();
      await fetch('/api/onboarding/tour-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, step: currentStep.step, action: 'PREV' }),
      });
    }
  };

  const handleSkip = async () => {
    const sid = getSessionId();
    await fetch('/api/onboarding/tour-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sid, action: 'SKIP' }),
    });
    onClose();
  };

  const handleReset = async () => {
    setIsCompleted(false);
    setCurrentStepIndex(0);
    const sid = getSessionId();
    await fetch('/api/onboarding/tour-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId: sid, action: 'RESET' }),
    });
  };

  const handleSubmitFeedback = async () => {
    const sid = getSessionId();
    await fetch('/api/onboarding/tour-progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: sid,
        step: 10,
        action: 'COMPLETE',
        feedback: { rating, comment },
      }),
    });
    setFeedbackSent(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl border border-[#E8E8E4] shadow-2xl w-full max-w-xl overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="px-6 py-4 bg-[#1A1A2E] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#E8C547] text-[#1A1A2E] flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4 fill-[#1A1A2E]" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold tracking-tight text-white flex items-center gap-2">
                <span>NEXUS GUIDED PRODUCT TOUR</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#E8C547]/20 text-[#E8C547] border border-[#E8C547]/30">
                  Step {currentStepIndex + 1} of {STOREFRONT_10_STEPS.length}
                </span>
              </h3>
              <p className="text-[11px] text-gray-300">
                Interactive walk-through for new customers & clients
              </p>
            </div>
          </div>
          <button
            onClick={handleSkip}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-white/10 transition"
            title="Skip Tour"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-100 h-1.5 overflow-hidden">
          <div
            className="bg-[#E8C547] h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Tour Body */}
        <div className="p-6 space-y-6">
          {!isCompleted ? (
            <>
              {/* Step Title & Icon */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-[#1A1A2E] flex items-center justify-center font-bold text-lg shrink-0">
                  {currentStep.step}
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-base font-bold text-[#1A1A2E]">
                    {currentStep.title}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {currentStep.description}
                  </p>
                </div>
              </div>

              {/* Action Hint Card */}
              <div className="p-3.5 bg-[#FAFAF8] rounded-xl border border-[#E8E8E4] flex items-start gap-3 text-xs">
                <HelpCircle className="w-4 h-4 text-[#1A1A2E] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-[#1A1A2E] block mb-0.5">How to use:</span>
                  <span className="text-gray-600">{currentStep.actionHint}</span>
                </div>
              </div>

              {/* Quick-links */}
              <div className="flex items-center justify-between text-xs pt-1">
                {onOpenVideo && (
                  <button
                    onClick={onOpenVideo}
                    className="text-[#1A1A2E] font-bold hover:underline flex items-center gap-1.5 text-[11px]"
                  >
                    <Play className="w-3.5 h-3.5 text-[#E8C547] fill-[#E8C547]" />
                    <span>Watch Tutorial Video</span>
                  </button>
                )}
                <a
                  href={currentStep.route}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-black flex items-center gap-1 text-[11px] underline"
                >
                  <span>Open target page</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </>
          ) : (
            /* Tour Completion & Feedback Screen */
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-serif text-lg font-bold text-[#1A1A2E]">
                  You have completed the Nexus Walkthrough!
                </h4>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  You are now ready to explore over 20,000+ products, try on clothes with AI Fit Studio, and enjoy rapid delivery.
                </p>
              </div>

              {/* Feedback Rating */}
              {!feedbackSent ? (
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3 max-w-sm mx-auto text-left">
                  <span className="text-xs font-bold text-gray-700 block">How helpful was this tour?</span>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        onClick={() => setRating(s)}
                        className="p-1 text-amber-400 hover:scale-110 transition"
                      >
                        <Star className={`w-5 h-5 ${s <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Optional comments or suggestions..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:outline-none focus:border-black"
                  />
                  <button
                    onClick={handleSubmitFeedback}
                    className="w-full py-2 bg-[#1A1A2E] text-white text-xs font-bold rounded-lg hover:bg-black transition"
                  >
                    Submit Feedback
                  </button>
                </div>
              ) : (
                <p className="text-xs text-emerald-700 font-bold">Thank you for your feedback!</p>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-gray-50 border-t border-[#E8E8E4] flex items-center justify-between">
          {!isCompleted ? (
            <>
              <button
                onClick={handleSkip}
                className="text-xs text-gray-400 hover:text-black font-semibold"
              >
                Skip Tour
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrev}
                  disabled={currentStepIndex === 0}
                  className="px-3 py-2 text-xs font-bold text-gray-600 hover:text-black rounded-xl border border-gray-200 hover:border-black disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  onClick={handleNext}
                  className="px-4 py-2 text-xs font-bold bg-[#1A1A2E] text-[#E8C547] hover:bg-black rounded-xl shadow transition flex items-center gap-1"
                >
                  <span>{currentStepIndex === STOREFRONT_10_STEPS.length - 1 ? 'Finish Tour' : 'Next Step'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-between">
              <button
                onClick={handleReset}
                className="text-xs text-gray-600 hover:text-black font-bold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Walkthrough</span>
              </button>
              <button
                onClick={onClose}
                className="px-5 py-2 text-xs font-bold bg-[#1A1A2E] text-[#E8C547] hover:bg-black rounded-xl transition"
              >
                Start Shopping
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WalkthroughTour;
