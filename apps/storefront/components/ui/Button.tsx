'use client';

import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'gold' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      type = 'button',
      ...props
    },
    ref
  ) => {
    // Variant styling
    const variantClasses = {
      primary:
        'bg-[#1A1A2E] text-white hover:bg-black active:bg-gray-900 border border-transparent shadow-sm',
      gold:
        'bg-[#E8C547] text-[#1A1A2E] hover:bg-[#d9b538] active:bg-[#c9a528] font-black border border-amber-300 shadow-sm',
      secondary:
        'bg-[#FAFAF8] text-[#1A1A2E] hover:bg-gray-100 active:bg-gray-200 border border-[#E8E8E4] shadow-2xs',
      outline:
        'bg-transparent text-[#1A1A2E] hover:bg-gray-50 active:bg-gray-100 border border-[#1A1A2E]',
      ghost:
        'bg-transparent text-gray-700 hover:text-black hover:bg-gray-100 active:bg-gray-200 border border-transparent',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 border border-transparent shadow-sm',
    }[variant];

    // Size styling
    const sizeClasses = {
      xs: 'py-1 px-2.5 text-[11px] rounded-lg gap-1.5',
      sm: 'py-1.5 px-3.5 text-xs rounded-xl gap-1.5 font-bold',
      md: 'py-2.5 px-5 text-xs rounded-xl gap-2 font-bold',
      lg: 'py-3.5 px-6 text-sm rounded-2xl gap-2.5 font-bold',
    }[size];

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`
          inline-flex items-center justify-center font-sans tracking-tight transition-all duration-150 select-none
          active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#1A1A2E]/20
          ${variantClasses}
          ${sizeClasses}
          ${fullWidth ? 'w-full' : ''}
          ${disabled || loading ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
          ${className}
        `}
        {...props}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          leftIcon && <span className="shrink-0">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
