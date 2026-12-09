'use client';

import React from 'react';
import { Check } from 'lucide-react';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: React.ReactNode;
  description?: string;
  error?: string;
  sizeVariant?: 'sm' | 'md' | 'lg';
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  error,
  disabled = false,
  sizeVariant = 'md',
  className = '',
  id,
  ...props
}: CheckboxProps) {
  const checkboxId = id || (typeof label === 'string' ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  const sizeStyles = {
    sm: 'w-4 h-4 rounded-md',
    md: 'w-5 h-5 rounded-lg',
    lg: 'w-6 h-6 rounded-xl',
  }[sizeVariant];

  const iconSizes = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4',
  }[sizeVariant];

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label
        htmlFor={checkboxId}
        className={`inline-flex items-start gap-2.5 select-none ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer group'
        }`}
      >
        <div className="relative inline-flex items-center justify-center mt-0.5">
          <input
            id={checkboxId}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            className="sr-only"
            {...props}
          />
          <div
            className={`
              ${sizeStyles} flex items-center justify-center border transition-all duration-150
              ${
                checked
                  ? 'bg-[#1A1A2E] border-[#1A1A2E] text-white shadow-xs'
                  : 'bg-white border-[#E8E8E4] group-hover:border-gray-400'
              }
              ${error ? 'border-rose-400 ring-2 ring-rose-500/20' : ''}
            `}
          >
            {checked && <Check className={`${iconSizes} stroke-[3] text-[#E8C547]`} />}
          </div>
        </div>

        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <span className="text-xs font-semibold text-[#1A1A2E] leading-snug">
                {label}
              </span>
            )}
            {description && (
              <span className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                {description}
              </span>
            )}
          </div>
        )}
      </label>

      {error && <p className="text-[11px] font-medium text-rose-600 mt-0.5">{error}</p>}
    </div>
  );
}
