'use client';

import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number | string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: 'pill' | 'underline' | 'segmented' | 'luxury';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'pill',
  size = 'md',
  className = '',
}: TabsProps) {
  const sizeStyles = {
    sm: 'text-xs py-1.5 px-3',
    md: 'text-xs py-2 px-4 font-bold',
    lg: 'text-sm py-2.5 px-5 font-bold',
  }[size];

  if (variant === 'luxury') {
    return (
      <div className={`flex items-center gap-1.5 p-1.5 bg-[#1A1A2E] rounded-2xl border border-[#E8C547]/30 shadow-inner overflow-x-auto ${className}`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center gap-2 rounded-xl transition-all duration-200 whitespace-nowrap select-none
                ${sizeStyles}
                ${
                  isActive
                    ? 'bg-[#E8C547] text-[#1A1A2E] shadow-md font-bold'
                    : tab.disabled
                    ? 'text-gray-500 cursor-not-allowed opacity-50'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }
              `}
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-[#1A1A2E] text-[#E8C547]' : 'bg-white/10 text-gray-300'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'segmented') {
    return (
      <div
        className={`inline-flex items-center p-1 bg-[#F4F4F0] rounded-2xl border border-[#E8E8E4] gap-1 overflow-x-auto ${className}`}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center gap-2 rounded-xl transition-all duration-200 whitespace-nowrap select-none
                ${sizeStyles}
                ${
                  isActive
                    ? 'bg-white text-[#1A1A2E] shadow-sm font-bold'
                    : tab.disabled
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-600 hover:text-black'
                }
              `}
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? 'bg-[#1A1A2E] text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'underline') {
    return (
      <div className={`flex items-center border-b border-[#E8E8E4] gap-6 overflow-x-auto ${className}`}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              disabled={tab.disabled}
              onClick={() => onChange(tab.id)}
              className={`
                flex items-center gap-2 pb-3 pt-1 border-b-2 transition-all duration-200 whitespace-nowrap select-none
                ${sizeStyles}
                ${
                  isActive
                    ? 'border-[#1A1A2E] text-[#1A1A2E] font-bold'
                    : tab.disabled
                    ? 'border-transparent text-gray-300 cursor-not-allowed'
                    : 'border-transparent text-gray-500 hover:text-black hover:border-gray-300'
                }
              `}
            >
              {tab.icon && <span>{tab.icon}</span>}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? 'bg-[#1A1A2E] text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Default: Pill variant
  return (
    <div className={`flex items-center gap-2 overflow-x-auto ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={`
              flex items-center gap-2 rounded-xl transition-all duration-200 whitespace-nowrap select-none border
              ${sizeStyles}
              ${
                isActive
                  ? 'bg-[#1A1A2E] text-white border-[#1A1A2E] shadow-sm'
                  : tab.disabled
                  ? 'border-transparent text-gray-300 cursor-not-allowed'
                  : 'bg-white text-gray-700 border-[#E8E8E4] hover:border-black'
              }
            `}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  isActive ? 'bg-[#E8C547] text-[#1A1A2E] font-black' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
