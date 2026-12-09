'use client';

import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outline' | 'goldAccent' | 'subtle';
  hoverEffect?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Card({
  variant = 'default',
  hoverEffect = false,
  header,
  footer,
  children,
  className = '',
  ...props
}: CardProps) {
  const variantStyles = {
    default: 'bg-white border border-[#E8E8E4] shadow-xs',
    elevated: 'bg-white border border-[#E8E8E4] shadow-lg',
    outline: 'bg-transparent border border-[#E8E8E4]',
    goldAccent: 'bg-white border-t-4 border-t-[#E8C547] border border-[#E8E8E4] shadow-sm',
    subtle: 'bg-[#FAFAF8] border border-[#E8E8E4]',
  }[variant];

  return (
    <div
      className={`
        rounded-2xl overflow-hidden transition-all duration-200 flex flex-col
        ${variantStyles}
        ${hoverEffect ? 'hover:-translate-y-0.5 hover:shadow-md' : ''}
        ${className}
      `}
      {...props}
    >
      {header && (
        <div className="p-4 sm:p-5 border-b border-[#E8E8E4] bg-white flex items-center justify-between gap-3">
          {header}
        </div>
      )}
      <div className="p-4 sm:p-6 flex-1">{children}</div>
      {footer && (
        <div className="p-4 sm:p-5 border-t border-[#E8E8E4] bg-[#FAFAF8] flex items-center justify-between gap-3">
          {footer}
        </div>
      )}
    </div>
  );
}
