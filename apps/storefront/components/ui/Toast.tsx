'use client';

import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export interface ToastProps {
  id?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
  duration?: number;
  className?: string;
}

export function Toast({
  type = 'success',
  title,
  message,
  onClose,
  duration = 4000,
  className = '',
}: ToastProps) {
  useEffect(() => {
    if (duration > 0 && onClose) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const typeConfig = {
    success: {
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
      border: 'border-emerald-500/30',
      badge: 'text-emerald-400',
    },
    error: {
      icon: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
      border: 'border-rose-500/30',
      badge: 'text-rose-400',
    },
    warning: {
      icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
      border: 'border-amber-500/30',
      badge: 'text-amber-400',
    },
    info: {
      icon: <Info className="w-4 h-4 text-[#E8C547] shrink-0" />,
      border: 'border-[#E8C547]/30',
      badge: 'text-[#E8C547]',
    },
  }[type];

  return (
    <div
      className={`
        bg-[#1A1A2E] text-white p-4 rounded-2xl border shadow-2xl flex items-start gap-3 max-w-sm w-full
        animate-in fade-in slide-in-from-top-4 duration-200 select-none
        ${typeConfig.border}
        ${className}
      `}
      role="alert"
    >
      <div className="mt-0.5">{typeConfig.icon}</div>
      <div className="flex-1 min-w-0">
        {title && (
          <h5 className="text-xs font-bold font-serif text-white leading-tight mb-0.5">
            {title}
          </h5>
        )}
        <p className="text-xs text-gray-300 leading-snug">{message}</p>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-white p-0.5 rounded-lg transition"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
