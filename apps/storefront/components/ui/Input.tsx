'use client';

import React, { useState, forwardRef } from 'react';
import { Eye, EyeOff, X, AlertCircle, CheckCircle2 } from 'lucide-react';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  sizeVariant?: 'sm' | 'md' | 'lg';
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helperText,
      error,
      success,
      leadingIcon,
      trailingIcon,
      clearable = false,
      onClear,
      sizeVariant = 'md',
      type = 'text',
      value,
      onChange,
      disabled,
      required,
      className = '',
      containerClassName = '',
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    const isPassword = type === 'password';
    const computedType = isPassword ? (showPassword ? 'text' : 'password') : type;

    // Size variants
    const sizeClasses = {
      sm: 'py-1.5 px-3 text-xs rounded-lg',
      md: 'py-2.5 px-3.5 text-sm rounded-xl',
      lg: 'py-3.5 px-4 text-base rounded-2xl',
    }[sizeVariant];

    const hasLeading = Boolean(leadingIcon);
    const hasTrailing = Boolean(trailingIcon || isPassword || (clearable && value));

    const handleClear = () => {
      if (onClear) {
        onClear();
      }
    };

    return (
      <div className={`w-full flex flex-col gap-1.5 ${containerClassName}`}>
        {/* Label */}
        {label && (
          <div className="flex items-center justify-between">
            <label
              htmlFor={inputId}
              className="text-xs font-bold text-[#1A1A2E] tracking-tight flex items-center gap-1 select-none"
            >
              <span>{label}</span>
              {required && <span className="text-rose-600 font-bold">*</span>}
            </label>
          </div>
        )}

        {/* Input Wrapper */}
        <div className="relative flex items-center w-full">
          {/* Leading Icon */}
          {leadingIcon && (
            <div className="absolute left-3.5 flex items-center justify-center text-gray-400 pointer-events-none select-none">
              {leadingIcon}
            </div>
          )}

          {/* Core Input Element */}
          <input
            ref={ref}
            id={inputId}
            type={computedType}
            value={value}
            onChange={onChange}
            disabled={disabled}
            required={required}
            className={`
              w-full bg-white text-[#1A1A1A] placeholder-gray-400 border transition-all duration-200 outline-none
              ${sizeClasses}
              ${hasLeading ? 'pl-10' : ''}
              ${hasTrailing ? 'pr-11' : ''}
              ${
                error
                  ? 'border-rose-400 focus:border-rose-600 focus:ring-3 focus:ring-rose-500/15 bg-rose-50/20'
                  : success
                  ? 'border-emerald-400 focus:border-emerald-600 focus:ring-3 focus:ring-emerald-500/15 bg-emerald-50/10'
                  : 'border-[#E8E8E4] hover:border-gray-400 focus:border-[#1A1A2E] focus:ring-3 focus:ring-[#1A1A2E]/10'
              }
              ${disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200' : 'shadow-2xs'}
              ${className}
            `}
            {...props}
          />

          {/* Trailing Controls (Clear, Password Toggle, or Custom Icon) */}
          <div className="absolute right-3 flex items-center gap-1.5 text-gray-400">
            {clearable && value && !disabled && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
                tabIndex={-1}
                aria-label="Clear input"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {isPassword && !disabled && (
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-1 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            )}

            {!isPassword && trailingIcon && <div className="pointer-events-none">{trailingIcon}</div>}

            {error && !trailingIcon && !isPassword && (
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            )}

            {success && !error && !trailingIcon && !isPassword && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
          </div>
        </div>

        {/* Validation or Helper Message */}
        {error ? (
          <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1 mt-0.5 animate-in fade-in">
            <span>{error}</span>
          </p>
        ) : success ? (
          <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1 mt-0.5 animate-in fade-in">
            <span>{success}</span>
          </p>
        ) : helperText ? (
          <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
