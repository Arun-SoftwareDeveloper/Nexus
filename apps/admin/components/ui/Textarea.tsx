'use client';

import React, { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      helperText,
      error,
      required,
      disabled,
      className = '',
      containerClassName = '',
      id,
      rows = 4,
      ...props
    },
    ref
  ) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
        {label && (
          <label
            htmlFor={textareaId}
            className="text-xs font-bold text-[#1A1A2E] tracking-tight flex items-center gap-1 select-none"
          >
            <span>{label}</span>
            {required && <span className="text-rose-600 font-bold">*</span>}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          disabled={disabled}
          required={required}
          className={`
            w-full p-3.5 text-xs bg-white text-[#1A1A1A] placeholder-gray-400 border rounded-xl transition-all duration-200 outline-none resize-none
            ${
              error
                ? 'border-rose-400 focus:border-rose-600 focus:ring-3 focus:ring-rose-500/15 bg-rose-50/20'
                : 'border-[#E8E8E4] focus:border-[#1A1A2E] focus:ring-3 focus:ring-[#1A1A2E]/10 hover:border-gray-400'
            }
            ${disabled ? 'opacity-60 bg-gray-50 cursor-not-allowed' : ''}
            ${className}
          `}
          {...props}
        />

        {error && (
          <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        {!error && helperText && (
          <p className="text-[11px] text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
