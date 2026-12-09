'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, X, Search, AlertCircle } from 'lucide-react';

export interface DropdownOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  group?: string;
}

export interface DropdownProps {
  options: DropdownOption[];
  value?: string | string[];
  onChange?: (val: any) => void;
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  isMulti?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  sizeVariant?: 'sm' | 'md' | 'lg';
  className?: string;
  containerClassName?: string;
}

export function Dropdown({
  options = [],
  value,
  onChange,
  label,
  placeholder = 'Select an option',
  helperText,
  error,
  disabled = false,
  required = false,
  isMulti = false,
  searchable = false,
  clearable = false,
  sizeVariant = 'md',
  className = '',
  containerClassName = '',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard accessibility (Escape, Enter)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus search input when opening
  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    }
    if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen, searchable]);

  // Filter options based on search query
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase();
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(query) ||
        (opt.description && opt.description.toLowerCase().includes(query)) ||
        (opt.group && opt.group.toLowerCase().includes(query))
    );
  }, [options, searchQuery]);

  // Group filtered options
  const groupedOptions = useMemo(() => {
    const groups: { [key: string]: DropdownOption[] } = {};
    filteredOptions.forEach((opt) => {
      const g = opt.group || '';
      if (!groups[g]) groups[g] = [];
      groups[g].push(opt);
    });
    return groups;
  }, [filteredOptions]);

  // Current selections
  const selectedValues = useMemo<string[]>(() => {
    if (value === undefined || value === null) return [];
    if (Array.isArray(value)) return value;
    return [String(value)];
  }, [value]);

  const selectedLabels = useMemo(() => {
    return options.filter((opt) => selectedValues.includes(opt.value));
  }, [options, selectedValues]);

  // Selection toggle handler
  const handleSelect = (optValue: string, isOptDisabled?: boolean) => {
    if (isOptDisabled || disabled) return;

    if (isMulti) {
      const exists = selectedValues.includes(optValue);
      const nextValues = exists
        ? selectedValues.filter((v) => v !== optValue)
        : [...selectedValues, optValue];
      onChange?.(nextValues);
    } else {
      onChange?.(optValue);
      setIsOpen(false);
    }
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(isMulti ? [] : '');
  };

  const handleRemoveChip = (e: React.MouseEvent, optValue: string) => {
    e.stopPropagation();
    if (isMulti) {
      onChange?.(selectedValues.filter((v) => v !== optValue));
    }
  };

  // Size styling
  const sizeClasses = {
    sm: 'py-1.5 px-3 text-xs rounded-lg min-h-[34px]',
    md: 'py-2 px-3.5 text-sm rounded-xl min-h-[42px]',
    lg: 'py-3 px-4 text-base rounded-2xl min-h-[50px]',
  }[sizeVariant];

  return (
    <div ref={containerRef} className={`w-full flex flex-col gap-1.5 relative ${containerClassName}`}>
      {/* Label */}
      {label && (
        <label className="text-xs font-bold text-[#1A1A2E] tracking-tight flex items-center gap-1 select-none">
          <span>{label}</span>
          {required && <span className="text-rose-600 font-bold">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className={`
          w-full bg-white text-[#1A1A1A] border transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 select-none
          ${sizeClasses}
          ${
            error
              ? 'border-rose-400 ring-2 ring-rose-500/10'
              : isOpen
              ? 'border-[#1A1A2E] ring-3 ring-[#1A1A2E]/10 shadow-sm'
              : 'border-[#E8E8E4] hover:border-gray-400'
          }
          ${disabled ? 'bg-gray-100 text-gray-400 cursor-not-allowed border-gray-200' : 'shadow-2xs'}
          ${className}
        `}
      >
        {/* Selected content / Chip tags */}
        <div className="flex-1 flex flex-wrap items-center gap-1.5 overflow-hidden">
          {selectedLabels.length === 0 ? (
            <span className="text-gray-400 font-normal truncate">{placeholder}</span>
          ) : isMulti ? (
            selectedLabels.map((item) => (
              <span
                key={item.value}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#1A1A2E]/5 text-[#1A1A2E] border border-[#1A1A2E]/10 rounded-md text-xs font-semibold"
              >
                {item.label}
                <button
                  type="button"
                  onClick={(e) => handleRemoveChip(e, item.value)}
                  className="hover:text-rose-600 transition"
                  tabIndex={-1}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))
          ) : (
            <div className="flex items-center gap-2 truncate">
              {selectedLabels[0].icon && <span>{selectedLabels[0].icon}</span>}
              <span className="font-medium text-[#1A1A1A] truncate">{selectedLabels[0].label}</span>
              {selectedLabels[0].badge && (
                <span className="px-1.5 py-0.2 bg-[#E8C547]/20 text-[#1A1A2E] text-[10px] font-bold rounded">
                  {selectedLabels[0].badge}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action icons (Clear & Chevron) */}
        <div className="flex items-center gap-1 text-gray-400 shrink-0">
          {clearable && selectedValues.length > 0 && !disabled && (
            <button
              type="button"
              onClick={handleClearAll}
              className="p-1 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-700 transition"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#1A1A2E]' : ''}`}
          />
        </div>
      </div>

      {/* Floating Dropdown Popover */}
      {isOpen && !disabled && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-[#E8E8E4] rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search Box if Searchable */}
          {searchable && (
            <div className="p-2.5 border-b border-[#E8E8E4] bg-[#FAFAF8] flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type to filter..."
                className="w-full bg-transparent text-xs text-[#1A1A1A] placeholder-gray-400 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 text-gray-400 hover:text-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Options List */}
          <div className="max-h-60 overflow-y-auto p-1.5 divide-y divide-gray-50">
            {Object.keys(groupedOptions).length === 0 || filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-xs text-gray-400">
                No matching options found.
              </div>
            ) : (
              Object.entries(groupedOptions).map(([groupName, groupOpts]) => (
                <div key={groupName} className="py-1">
                  {groupName && (
                    <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      {groupName}
                    </div>
                  )}
                  {groupOpts.map((opt) => {
                    const isSelected = selectedValues.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={opt.disabled}
                        onClick={() => handleSelect(opt.value, opt.disabled)}
                        className={`
                          w-full px-3 py-2 rounded-xl text-left text-xs transition flex items-center justify-between gap-2
                          ${
                            isSelected
                              ? 'bg-[#1A1A2E] text-white font-semibold'
                              : opt.disabled
                              ? 'text-gray-300 cursor-not-allowed'
                              : 'text-gray-800 hover:bg-[#FAFAF8]'
                          }
                        `}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {opt.icon && (
                            <span className={isSelected ? 'text-[#E8C547]' : 'text-gray-500'}>
                              {opt.icon}
                            </span>
                          )}
                          <div className="truncate">
                            <span className="block truncate">{opt.label}</span>
                            {opt.description && (
                              <span
                                className={`text-[10px] block truncate ${
                                  isSelected ? 'text-gray-300' : 'text-gray-400'
                                }`}
                              >
                                {opt.description}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {opt.badge && (
                            <span
                              className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                                isSelected
                                  ? 'bg-white/20 text-[#E8C547]'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {opt.badge}
                            </span>
                          )}
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#E8C547]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Error or Helper Message */}
      {error ? (
        <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1 mt-0.5 animate-in fade-in">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{helperText}</p>
      ) : null}
    </div>
  );
}
