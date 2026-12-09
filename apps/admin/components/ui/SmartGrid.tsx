'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Columns3,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';

export interface SmartGridColumn<T> {
  key: string;
  header: string;
  accessor?: (row: T) => React.ReactNode;
  tooltipAccessor?: (row: T) => string;
  sortValue?: (row: T) => string | number;
  align?: 'left' | 'center' | 'right';
  truncate?: boolean;
  widthClass?: string;
  maxWidthClass?: string;
  expandedWidthClass?: string;
  hideable?: boolean;
  defaultHidden?: boolean;
  nowrap?: boolean;
}

export interface SmartGridProps<T> {
  data: T[];
  columns: SmartGridColumn<T>[];
  rowKey: (row: T) => string;
  title?: string;
  subtitle?: string;
  renderExpandedRow?: (row: T) => React.ReactNode;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (row: T, term: string) => boolean;
  toolbarExtra?: React.ReactNode;
  headerRight?: React.ReactNode;
  emptyMessage?: string;
  loading?: boolean;
  pageSizeOptions?: number[];
  defaultPageSize?: number | 'auto';
  // Optional server-side pagination hooks
  serverTotal?: number;
  serverPage?: number;
  serverPageSize?: number;
  onServerPageChange?: (page: number) => void;
  onServerPageSizeChange?: (size: number) => void;
}

function getSmartInitialPageSize(options: number[]): number {
  if (typeof window === 'undefined') return options[0] ?? 5;
  const h = window.innerHeight;
  // Reserve ~360px for header, KPIs, toolbar & pagination footer; ~56px per row
  const estimatedRows = Math.floor((h - 360) / 56);
  if (estimatedRows <= 6) return options.includes(5) ? 5 : options[0];
  if (estimatedRows <= 12) return options.includes(10) ? 10 : options[0];
  return options.includes(10) ? 10 : options[0];
}

export function SmartGrid<T>({
  data,
  columns,
  rowKey,
  title,
  subtitle,
  renderExpandedRow,
  searchable = true,
  searchPlaceholder = 'Search table...',
  searchFilter,
  toolbarExtra,
  headerRight,
  emptyMessage = 'No records found.',
  loading = false,
  pageSizeOptions = [5, 10, 20, 50, 100],
  defaultPageSize = 'auto',
  serverTotal,
  serverPage,
  serverPageSize,
  onServerPageChange,
  onServerPageSizeChange,
}: SmartGridProps<T>) {
  const isServerPaginated = typeof serverTotal === 'number' && typeof onServerPageChange === 'function';

  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [expandedCols, setExpandedCols] = useState<Record<string, boolean>>({});
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    columns.forEach((c) => {
      if (c.defaultHidden) initial[c.key] = true;
    });
    return initial;
  });
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const [localPage, setLocalPage] = useState(1);
  const [localPageSize, setLocalPageSize] = useState<number>(() =>
    defaultPageSize === 'auto' ? (pageSizeOptions[0] ?? 5) : defaultPageSize
  );

  // Auto-calculate initial page size based on screen height on mount
  useEffect(() => {
    if (defaultPageSize === 'auto' && !isServerPaginated) {
      setLocalPageSize(getSmartInitialPageSize(pageSizeOptions));
    }
  }, [defaultPageSize, isServerPaginated]);

  const currentPage = isServerPaginated ? (serverPage || 1) : localPage;
  const pageSize = isServerPaginated ? (serverPageSize || pageSizeOptions[0] || 5) : localPageSize;

  // Filter rows client-side when search term is entered
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase().trim();
    return data.filter((row) => {
      if (searchFilter) return searchFilter(row, term);
      return columns.some((col) => {
        const tip = col.tooltipAccessor?.(row);
        if (tip && tip.toLowerCase().includes(term)) return true;
        const raw = col.accessor ? col.accessor(row) : (row as any)[col.key];
        if (typeof raw === 'string' || typeof raw === 'number') {
          return String(raw).toLowerCase().includes(term);
        }
        return false;
      });
    });
  }, [data, searchTerm, searchFilter, columns]);

  // Sort rows
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;
    const col = columns.find((c) => c.key === sortConfig.key);
    if (!col) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = col.sortValue
        ? col.sortValue(a)
        : col.tooltipAccessor
          ? col.tooltipAccessor(a)
          : (a as any)[col.key] ?? '';
      const bVal = col.sortValue
        ? col.sortValue(b)
        : col.tooltipAccessor
          ? col.tooltipAccessor(b)
          : (b as any)[col.key] ?? '';

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
      return sortConfig.direction === 'asc' ? cmp : -cmp;
    });
  }, [filteredData, sortConfig, columns]);

  const totalCount = isServerPaginated ? serverTotal! : sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const visibleRows = useMemo(() => {
    if (isServerPaginated) return sortedData;
    const start = (safePage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [isServerPaginated, sortedData, safePage, pageSize]);

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenCols[col.key]),
    [columns, hiddenCols]
  );

  const handleSort = (key: string) => {
    setSortConfig((prev) => {
      if (!prev || prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return null;
    });
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    if (isServerPaginated) {
      onServerPageChange?.(clamped);
    } else {
      setLocalPage(clamped);
    }
  };

  const handlePageSizeChange = (nextSize: number) => {
    if (isServerPaginated) {
      onServerPageSizeChange?.(nextSize);
      onServerPageChange?.(1);
    } else {
      setLocalPageSize(nextSize);
      setLocalPage(1);
    }
  };

  const toggleRowExpand = (id: string) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleColExpand = (key: string) => {
    setExpandedCols((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const startItem = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalCount);

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
      {/* Header & Smart Toolbar */}
      {(title || searchable || toolbarExtra || headerRight) && (
        <div className="p-4 sm:p-5 border-b border-[#E8E8E4] bg-[#FAFAF8] space-y-3">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3">
            <div>
              {title && <h3 className="text-base font-bold text-[#1A1A2E]">{title}</h3>}
              {subtitle && <p className="text-xs text-[#6B6B6B] mt-0.5">{subtitle}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              {searchable && (
                <div className="relative flex-1 sm:flex-initial sm:w-56">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      if (!isServerPaginated) setLocalPage(1);
                    }}
                    placeholder={searchPlaceholder}
                    autoComplete="off"
                    className="w-full pl-8 pr-7 py-1.5 bg-white border border-[#E8E8E4] rounded-lg text-xs text-[#1A1A1A] placeholder-gray-400 focus:outline-none focus:border-[#1A1A2E]"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
                      aria-label="Clear search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Column Visibility Picker */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setColMenuOpen((p) => !p)}
                  className="px-2.5 py-1.5 bg-white border border-[#E8E8E4] hover:border-[#1A1A2E] rounded-lg text-xs font-semibold text-gray-700 flex items-center gap-1.5 transition"
                  title="Show or hide grid columns"
                >
                  <Columns3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Columns</span>
                </button>
                {colMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setColMenuOpen(false)} />
                    <div className="absolute right-0 mt-1.5 w-48 bg-white border border-[#E8E8E4] rounded-xl shadow-xl z-30 p-2 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2 py-1">
                        Visible Columns
                      </div>
                      {columns.map((col) => (
                        <label
                          key={col.key}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 cursor-pointer text-xs text-[#1A1A1A]"
                        >
                          <input
                            type="checkbox"
                            checked={!hiddenCols[col.key]}
                            disabled={col.hideable === false}
                            onChange={() =>
                              setHiddenCols((prev) => ({ ...prev, [col.key]: !prev[col.key] }))
                            }
                            className="rounded border-gray-300"
                          />
                          <span className="truncate">{col.header}</span>
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {headerRight}
            </div>
          </div>

          {toolbarExtra && <div className="flex flex-wrap items-center gap-2">{toolbarExtra}</div>}
        </div>
      )}

      {/* Table Viewport */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="bg-[#F4F4F0] text-[#6B6B6B] font-bold uppercase tracking-wider border-b border-[#E8E8E4]">
            <tr>
              {renderExpandedRow && <th className="py-3 pl-4 pr-1 w-8" aria-label="Expand Row" />}
              {visibleColumns.map((col) => {
                const isSorted = sortConfig?.key === col.key;
                const isColExpanded = expandedCols[col.key];
                const canSort = Boolean(col.sortValue || col.tooltipAccessor);

                return (
                  <th
                    key={col.key}
                    className={`py-3 px-4 select-none ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    }`}
                  >
                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        col.align === 'right' ? 'justify-end' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => canSort && handleSort(col.key)}
                        className={`inline-flex items-center gap-1 ${
                          canSort ? 'hover:text-[#1A1A2E] cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        <span>{col.header}</span>
                        {canSort && (
                          <span className="text-gray-400">
                            {isSorted ? (
                              sortConfig?.direction === 'asc' ? (
                                <ArrowUp className="w-3 h-3 text-[#1A1A2E]" />
                              ) : (
                                <ArrowDown className="w-3 h-3 text-[#1A1A2E]" />
                              )
                            ) : (
                              <ArrowUpDown className="w-3 h-3 opacity-60" />
                            )}
                          </span>
                        )}
                      </button>

                      {col.truncate !== false && (
                        <button
                          type="button"
                          onClick={() => toggleColExpand(col.key)}
                          title={isColExpanded ? 'Collapse column width' : 'Expand column width'}
                          className="p-0.5 text-gray-400 hover:text-[#1A1A2E] rounded transition"
                        >
                          {isColExpanded ? (
                            <Minimize2 className="w-3 h-3 text-amber-600" />
                          ) : (
                            <Maximize2 className="w-2.5 h-2.5 opacity-60 hover:opacity-100" />
                          )}
                        </button>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#E8E8E4] text-[#1A1A1A]">
            {loading && visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (renderExpandedRow ? 1 : 0)}
                  className="py-10 text-center text-gray-400"
                >
                  Loading records...
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (renderExpandedRow ? 1 : 0)}
                  className="py-10 text-center text-gray-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => {
                const id = rowKey(row);
                const isExpanded = Boolean(expandedRows[id]);

                return (
                  <React.Fragment key={id}>
                    <tr className={`hover:bg-gray-50/90 transition ${isExpanded ? 'bg-[#FAFAF8]' : ''}`}>
                      {renderExpandedRow && (
                        <td className="py-3.5 pl-4 pr-1 align-middle">
                          <button
                            type="button"
                            onClick={() => toggleRowExpand(id)}
                            className="p-1 rounded-md hover:bg-gray-200/70 text-gray-500 hover:text-[#1A1A2E] transition"
                            title={isExpanded ? 'Collapse details' : 'Expand full row details'}
                            aria-label="Toggle row details"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-[#1A1A2E]" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                      )}

                      {visibleColumns.map((col) => {
                        const cellContent = col.accessor ? col.accessor(row) : (row as any)[col.key];
                        const tooltipText =
                          col.tooltipAccessor?.(row) ||
                          (typeof cellContent === 'string' || typeof cellContent === 'number'
                            ? String(cellContent)
                            : undefined);
                        const isColExpanded = expandedCols[col.key];
                        const shouldTruncate = col.truncate !== false && !isColExpanded;
                        const widthClass = isColExpanded
                          ? col.expandedWidthClass || 'min-w-[260px] max-w-md whitespace-normal'
                          : `${col.widthClass || ''} ${col.maxWidthClass || (shouldTruncate ? 'max-w-[200px]' : '')}`.trim();

                        return (
                          <td
                            key={col.key}
                            title={shouldTruncate && tooltipText ? tooltipText : undefined}
                            className={`py-3.5 px-4 align-middle ${
                              col.align === 'right'
                                ? 'text-right'
                                : col.align === 'center'
                                  ? 'text-center'
                                  : 'text-left'
                            } ${col.nowrap ? 'whitespace-nowrap' : ''} ${widthClass} relative group/cell`}
                          >
                            {shouldTruncate ? (
                              <div className="truncate w-full overflow-hidden text-ellipsis whitespace-nowrap">
                                {cellContent}
                              </div>
                            ) : (
                              <div>{cellContent}</div>
                            )}

                            {/* Rich Hover Tooltip for truncated text */}
                            {shouldTruncate && tooltipText && tooltipText.length > 22 && (
                              <div className="pointer-events-none opacity-0 group-hover/cell:opacity-100 transition-opacity duration-150 absolute left-4 bottom-full mb-1 z-30 max-w-xs w-max bg-[#131921] text-white text-[11px] font-normal px-2.5 py-1.5 rounded-lg shadow-xl whitespace-normal break-words">
                                {tooltipText}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {renderExpandedRow && isExpanded && (
                      <tr className="bg-[#FAFAF8] border-b border-[#E8E8E4]">
                        <td colSpan={visibleColumns.length + 1} className="px-6 py-4">
                          {renderExpandedRow(row)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Smart Pagination Bar (Starting from 5) */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#FAFAF8] border-t border-[#E8E8E4] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3 text-gray-600">
          <span>
            Showing <strong className="text-[#1A1A2E]">{startItem}</strong>–
            <strong className="text-[#1A1A2E]">{endItem}</strong> of{' '}
            <strong className="text-[#1A1A2E]">{totalCount}</strong>
          </span>

          <div className="flex items-center gap-1.5">
            <label htmlFor="smartgrid-pagesize" className="text-gray-500">
              Rows:
            </label>
            <select
              id="smartgrid-pagesize"
              value={pageSize}
              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
              className="px-2 py-1 bg-white border border-[#E8E8E4] rounded-lg text-xs font-semibold text-[#1A1A2E] focus:outline-none focus:border-[#1A1A2E]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handlePageChange(1)}
            disabled={safePage <= 1}
            className="p-1.5 rounded-lg border border-[#E8E8E4] bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
            title="First Page"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handlePageChange(safePage - 1)}
            disabled={safePage <= 1}
            className="p-1.5 rounded-lg border border-[#E8E8E4] bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
            title="Previous Page"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <span className="px-3 py-1 font-semibold text-[#1A1A2E]">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => handlePageChange(safePage + 1)}
            disabled={safePage >= totalPages}
            className="p-1.5 rounded-lg border border-[#E8E8E4] bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
            title="Next Page"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handlePageChange(totalPages)}
            disabled={safePage >= totalPages}
            className="p-1.5 rounded-lg border border-[#E8E8E4] bg-white text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
            title="Last Page"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
