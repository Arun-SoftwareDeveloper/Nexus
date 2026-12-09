'use client';

import React from 'react';
import { X } from 'lucide-react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'gold' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  pulse?: boolean;
  onRemove?: () => void;
  children: React.ReactNode;
}

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  pulse = false,
  onRemove,
  children,
  className = '',
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: 'bg-[#1A1A2E]/8 text-[#1A1A2E] border border-[#1A1A2E]/15',
    gold: 'bg-[#E8C547]/20 text-[#1A1A2E] border border-[#E8C547]/40 font-black',
    success: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border border-rose-200',
    info: 'bg-blue-50 text-blue-800 border border-blue-200',
    purple: 'bg-purple-50 text-purple-800 border border-purple-200',
    outline: 'bg-transparent text-gray-700 border border-[#E8E8E4]',
  }[variant];

  const dotColors = {
    default: 'bg-[#1A1A2E]',
    gold: 'bg-amber-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-blue-500',
    purple: 'bg-purple-500',
    outline: 'bg-gray-400',
  }[variant];

  const sizeStyles = {
    sm: 'text-[10px] py-0.5 px-2 rounded-md gap-1',
    md: 'text-xs py-1 px-2.5 rounded-lg gap-1.5',
    lg: 'text-sm py-1.5 px-3.5 rounded-xl gap-2',
  }[size];

  return (
    <span
      className={`
        inline-flex items-center font-bold tracking-tight select-none
        ${variantStyles}
        ${sizeStyles}
        ${className}
      `}
      {...props}
    >
      {dot && (
        <span className="relative flex h-2 w-2 shrink-0">
          {pulse && (
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColors}`}
            />
          )}
          <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColors}`} />
        </span>
      )}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="hover:opacity-75 transition ml-0.5"
          aria-label="Remove"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </span>
  );
}
