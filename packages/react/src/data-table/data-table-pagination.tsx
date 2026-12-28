'use client';

import { Button } from '@/components/ui/button';
import { renderIcon } from './data-table-icons';
import { dataTableIconButtonClass } from './data-table-styles';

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
        <div className="flex flex-col items-center justify-between gap-4 px-1 text-xs sm:flex-row">
            <div className="order-2 text-muted-foreground sm:order-1" role="status" aria-live="polite">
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
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:gap-x-6">
                    {onPerPageChange && effectivePerPageOptions.length > 0 && (
                        <div className="flex items-center gap-2.5">
                            <label
                                htmlFor="per-page"
                                className="whitespace-nowrap font-medium text-foreground"
                            >
                                Rows per page
                            </label>
                            <div className="relative inline-flex items-center">
                                <select
                                    id="per-page"
                                    aria-label="Rows per page"
                                    value={String(perPage)}
                                    onChange={(event) => onPerPageChange(Number(event.target.value))}
                                    className="h-8 w-20 cursor-pointer appearance-none rounded-lg border border-input bg-background pl-3 pr-8 text-sm font-medium text-foreground shadow-xs transition-colors focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {effectivePerPageOptions.map((option) => (
                                        <option key={String(option)} value={String(option)}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                                <span
                                    className="pointer-events-none absolute right-2.5 inline-flex items-center text-muted-foreground"
                                    aria-hidden="true"
                                >
                                    {renderIcon('ChevronDown')}
                                </span>
                            </div>
                        </div>
                    )}
                    <div className="whitespace-nowrap font-medium text-foreground">
                        Page {displayPage} of {pageCount}
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className={dataTableIconButtonClass}
                            onClick={() => onPageChange(1)}
                            disabled={displayPage <= 1}
                            aria-label="First page"
                        >
                            {renderIcon('ChevronsLeft')}
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className={dataTableIconButtonClass}
                            onClick={() => onPageChange(displayPage - 1)}
                            disabled={displayPage <= 1}
                            aria-label="Previous page"
                        >
                            {renderIcon('ChevronLeft')}
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className={dataTableIconButtonClass}
                            onClick={() => onPageChange(displayPage + 1)}
                            disabled={displayPage >= pageCount}
                            aria-label="Next page"
                        >
                            {renderIcon('ChevronRight')}
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className={dataTableIconButtonClass}
                            onClick={() => onPageChange(pageCount)}
                            disabled={displayPage >= pageCount}
                            aria-label="Last page"
                        >
                            {renderIcon('ChevronsRight')}
                        </Button>
                    </div>
                </div>
            </nav>
        </div>
    );
}
