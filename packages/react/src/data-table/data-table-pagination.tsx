'use client';

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

import type { DataTableMeta } from './types';

export interface DataTablePaginationProps {
    currentPage: number;
    perPage: number;
    onPageChange: (_page: number) => void;
    totalPages: number;
    totalItems: number;
    /** Range from the accepted response, when separate from the navigation state. */
    resultRange?: Pick<DataTableMeta, 'from' | 'to'>;
    /** Optional callback when page size changes. */
    onPerPageChange?: (_perPage: number) => void;
    /** Available page size options. */
    perPageOptions?: number[];
    /** Number of selected rows. */
    selectedCount?: number;
}

export function DataTablePagination({
    currentPage,
    perPage,
    onPageChange,
    totalPages,
    totalItems,
    resultRange,
    onPerPageChange,
    perPageOptions,
    selectedCount,
}: DataTablePaginationProps) {
    const pageCount = Math.max(1, totalPages);
    // Keep the controls and the standalone range fallback valid while an
    // out-of-range page recovers.
    const displayPage = Math.min(Math.max(1, currentPage), pageCount);
    const { from, to } = resultRange ?? {
        from:
            totalItems === 0
                ? 0
                : Math.min(Math.max(1, (displayPage - 1) * perPage + 1), totalItems),
        to: totalItems === 0 ? 0 : Math.min(displayPage * perPage, totalItems),
    };
    const effectivePerPageOptions = perPageOptions
        ? perPageOptions.includes(perPage)
            ? perPageOptions
            : [...perPageOptions, perPage].sort((a, b) => a - b)
        : [];

    return (
        <div className="flex flex-col gap-3 px-2 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div
                className="order-2 text-xs text-muted-foreground sm:order-1"
                role="status"
                aria-live="polite"
            >
                {typeof selectedCount === 'number' && selectedCount > 0 ? (
                    <span>
                        <span className="font-medium text-foreground">{selectedCount}</span> of{' '}
                        <span className="font-medium text-foreground">{totalItems}</span> row(s)
                        selected.
                    </span>
                ) : (
                    <span>
                        Showing <span className="font-medium text-foreground">{from ?? 0}</span> to{' '}
                        <span className="font-medium text-foreground">{to ?? 0}</span> of{' '}
                        <span className="font-medium text-foreground">{totalItems}</span> results
                    </span>
                )}
            </div>
            <nav aria-label="Pagination" className="order-1 sm:order-2">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {onPerPageChange && effectivePerPageOptions.length > 0 && (
                        <div className="flex items-center gap-1.5">
                            <label
                                htmlFor="per-page"
                                className="text-xs font-medium text-muted-foreground whitespace-nowrap"
                            >
                                Rows per page
                            </label>
                            <Select
                                value={String(perPage)}
                                onValueChange={(value: string) =>
                                    onPerPageChange(Number(value))
                                }
                            >
                                <SelectTrigger
                                    id="per-page"
                                    aria-label="Rows per page"
                                    className="h-7 w-[68px] text-xs"
                                >
                                    <SelectValue placeholder={String(perPage)} />
                                </SelectTrigger>
                                <SelectContent side="top">
                                    {effectivePerPageOptions.map((option) => (
                                        <SelectItem key={String(option)} value={String(option)}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    <div className="px-1 text-xs font-medium tabular-nums whitespace-nowrap">
                        Page {displayPage} of {pageCount}
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => onPageChange(1)}
                            disabled={displayPage <= 1}
                            aria-label="First page"
                        >
                            <ChevronsLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => onPageChange(displayPage - 1)}
                            disabled={displayPage <= 1}
                            aria-label="Previous page"
                        >
                            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => onPageChange(displayPage + 1)}
                            disabled={displayPage >= pageCount}
                            aria-label="Next page"
                        >
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => onPageChange(pageCount)}
                            disabled={displayPage >= pageCount}
                            aria-label="Last page"
                        >
                            <ChevronsRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            </nav>
        </div>
    );
}
