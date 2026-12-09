'use client';

import React from 'react';

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  size = 'md',
  className = '',
}: ToggleSwitchProps) {
  const sizeConfig = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-11 h-6', thumb: 'w-4 h-4', translate: 'translate-x-5' },
    lg: { track: 'w-14 h-7', thumb: 'w-5 h-5', translate: 'translate-x-7' },
  }[size];

  return (
    <label
      className={`inline-flex items-start gap-3 cursor-pointer select-none ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative inline-flex items-center mt-0.5">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        {/* Track */}
        <div
          className={`
            ${sizeConfig.track} rounded-full transition-colors duration-200 ease-in-out
            ${checked ? 'bg-[#1A1A2E]' : 'bg-gray-200'}
            peer-focus:ring-2 peer-focus:ring-[#1A1A2E]/20
          `}
        />
        {/* Thumb */}
        <div
          className={`
            ${sizeConfig.thumb} absolute left-1 bg-white rounded-full shadow-md transition-transform duration-200 ease-in-out
            ${checked ? sizeConfig.translate : 'translate-x-0'}
          `}
        />
      </div>

      {(label || description) && (
        <div className="flex flex-col">
          {label && <span className="text-xs font-bold text-[#1A1A2E]">{label}</span>}
          {description && <span className="text-[11px] text-gray-500 mt-0.5">{description}</span>}
        </div>
      )}
    </label>
  );
}
