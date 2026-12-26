'use client';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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
    // Keep the controls valid while an out-of-range page recovers.
    const displayPage = Math.min(Math.max(1, currentPage), pageCount);
    const effectivePerPageOptions = perPageOptions
        ? perPageOptions.includes(perPage)
            ? perPageOptions
            : [...perPageOptions, perPage].sort((a, b) => a - b)
        : [];
    // `resultRange` is retained for backward compatibility; the design shows the
    // selection count on the left instead of the accepted range.
    void resultRange;

    const selected = typeof selectedCount === 'number' ? selectedCount : 0;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-2 py-4 text-xs">
            <div className="text-muted-foreground order-2 sm:order-1" role="status" aria-live="polite">
                {selected > 0 ? (
                    totalItems === 0 ? (
                        <span>{selected} row(s) selected.</span>
                    ) : (
                        <span>
                            {selected} of {totalItems} row(s) selected.
                        </span>
                    )
                ) : (
                    <span>0 rows selected.</span>
                )}
            </div>
            <nav aria-label="Pagination" className="order-1 sm:order-2">
                <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                    {onPerPageChange && effectivePerPageOptions.length > 0 && (
                        <div className="flex items-center gap-2">
                            <label htmlFor="per-page" className="text-muted-foreground whitespace-nowrap">
                                Rows per page
                            </label>
                            <Select
                                value={String(perPage)}
                                onValueChange={(value: string) => onPerPageChange(Number(value))}
                            >
                                <SelectTrigger id="per-page" aria-label="Rows per page" className="h-8 w-[72px]">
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
                    <div className="flex items-center justify-center whitespace-nowrap">
                        Page {displayPage} of {pageCount}
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 disabled:opacity-50"
                            onClick={() => onPageChange(1)}
                            disabled={displayPage <= 1}
                            aria-label="First page"
                        >
                            <span className="sr-only">First</span>
                            ««
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 disabled:opacity-50"
                            onClick={() => onPageChange(displayPage - 1)}
                            disabled={displayPage <= 1}
                            aria-label="Previous page"
                        >
                            <span className="sr-only">Previous</span>
                            «
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 disabled:opacity-50"
                            onClick={() => onPageChange(displayPage + 1)}
                            disabled={displayPage >= pageCount}
                            aria-label="Next page"
                        >
                            <span className="sr-only">Next</span>
                            »
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 disabled:opacity-50"
                            onClick={() => onPageChange(pageCount)}
                            disabled={displayPage >= pageCount}
                            aria-label="Last page"
                        >
                            <span className="sr-only">Last</span>
                            »»
                        </Button>
                    </div>
                </div>
            </nav>
        </div>
    );
}
