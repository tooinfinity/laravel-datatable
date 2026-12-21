'use client';

import { useId } from 'react';
import type { ReactTable, RowData } from '@tanstack/react-table';
import { ListFilter, Search } from 'lucide-react';
import type { DataTableFeatures } from './table-features';
import {
    filterValueMatches,
    getActiveFilterCount,
    getFilterableColumns,
    isFilterActive,
    normalizeBooleanFilterValue,
    updateMultiSelectFilterValue,
    updateSelectFilterValue,
    type DataTableFilterColumnInfo,
} from './data-table-filter-utils';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';

export interface DataTableFilterMenuProps<TData extends RowData = Record<string, unknown>> {
    table: ReactTable<DataTableFeatures, TData>;
    /** Active per-column filters keyed by column id. */
    filters?: Record<string, unknown>;
    /** Active per-column searches keyed by column id. */
    columnSearches?: Record<string, string>;
    /** Fired when a per-column filter value changes. */
    onFilterChange?: (_column: string, _value: unknown) => void;
    /** Fired when a per-column search value changes. */
    onColumnSearchChange?: (_column: string, _value: string) => void;
    /** Fired when a per-column filter or search is cleared. */
    onClearFilter?: (_column: string, _clearSearch: boolean) => void;
    /** Clears every filter and column search. */
    onResetFilters?: () => void;
    disabled?: boolean;
    align?: 'start' | 'center' | 'end';
    className?: string;
}

export function DataTableFilterMenu<TData extends RowData = Record<string, unknown>>({
    table,
    filters = {},
    columnSearches = {},
    onFilterChange,
    onColumnSearchChange,
    onClearFilter,
    onResetFilters,
    disabled = false,
    align = 'start',
    className,
}: DataTableFilterMenuProps<TData>) {
    // Filters live on the mutable table state; opt out of React Compiler
    // memoization so the trigger count and controls stay in sync.
    'use no memo';

    const idPrefix = useId().replace(/:/g, '');
    const headingId = `${idPrefix}-filters-heading`;
    const columns = getFilterableColumns(table);
    const filterValues = new Map<string, unknown>();
    columns.forEach((column) => {
        filterValues.set(
            column.columnId,
            column.columnId in filters
                ? filters[column.columnId]
                : table.getColumn?.(column.columnId)?.getFilterValue(),
        );
    });
    const activeCount = getActiveFilterCount(
        Object.fromEntries(filterValues),
        columnSearches,
        columns,
    );
    const hasSearchHandler = onColumnSearchChange !== undefined;

    if (columns.length === 0) {
        return null;
    }

    const handleFilterChange = (columnId: string, value: unknown) => {
        if (onFilterChange) {
            onFilterChange(columnId, value);

            return;
        }

        table.getColumn?.(columnId)?.setFilterValue(value);
    };

    const handleClearFilter = (column: DataTableFilterColumnInfo, clearSearch: boolean) => {
        if (onClearFilter) {
            onClearFilter(column.columnId, clearSearch);

            return;
        }

        handleFilterChange(column.columnId, undefined);

        if (clearSearch) {
            onColumnSearchChange?.(column.columnId, '');
        }
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    className={cn('h-8 gap-1.5 px-2.5 text-xs', className)}
                >
                    <ListFilter
                        className="h-3.5 w-3.5 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span>Filter</span>
                    {activeCount > 0 && (
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium leading-none text-secondary-foreground">
                            {activeCount}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align={align}
                sideOffset={6}
                aria-labelledby={headingId}
                className="w-[min(22rem,calc(100vw-2rem))] p-0"
            >
                <div className="flex items-start justify-between gap-2 border-b px-3 py-2.5">
                    <div>
                        <h3 id={headingId} className="text-sm font-semibold leading-none">
                            Filters
                        </h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                            Search or filter rows by column.
                        </p>
                    </div>
                    {activeCount > 0 && onResetFilters && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                            onClick={onResetFilters}
                        >
                            Clear all
                        </Button>
                    )}
                </div>
                <div className="max-h-[min(28rem,60vh)] overflow-y-auto">
                    {columns.map((column, index) => {
                        const filterValue = filterValues.get(column.columnId);
                        const searchValue = columnSearches[column.columnId] ?? '';
                        const hasActiveFilter = isFilterActive(filterValue);
                        const hasActiveSearch = Boolean(searchValue);
                        const showSearch = column.canSearch && hasSearchHandler;
                        const showFilter = column.canFilter;
                        const canClear =
                            (hasActiveFilter || hasActiveSearch) &&
                            (onClearFilter !== undefined ||
                                onFilterChange !== undefined ||
                                hasSearchHandler);
                        const searchInputId = `${idPrefix}-search-${column.columnId}`;
                        const filterInputId = `${idPrefix}-filter-${column.columnId}`;
                        const booleanValue = normalizeBooleanFilterValue(filterValue);

                        return (
                            <section
                                key={column.columnId}
                                aria-label={column.label}
                                className={cn('space-y-2.5 px-3 py-3', index > 0 && 'border-t')}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold">{column.label}</span>
                                    {canClear && (
                                        <button
                                            type="button"
                                            aria-label={`Clear ${column.label} filter`}
                                            className="text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                                            onClick={() =>
                                                handleClearFilter(
                                                    column,
                                                    Boolean(column.canSearch && searchValue),
                                                )
                                            }
                                        >
                                            Clear
                                        </button>
                                    )}
                                </div>

                                {showSearch && (
                                    <div className="space-y-1">
                                        <label
                                            htmlFor={searchInputId}
                                            className="block text-[11px] font-medium text-muted-foreground"
                                        >
                                            Search {column.label}
                                        </label>
                                        <div className="relative">
                                            <Search
                                                className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                                                aria-hidden="true"
                                            />
                                            <Input
                                                id={searchInputId}
                                                placeholder={`Search ${column.label}...`}
                                                value={searchValue}
                                                onChange={(event) =>
                                                    onColumnSearchChange?.(
                                                        column.columnId,
                                                        event.target.value,
                                                    )
                                                }
                                                className="h-8 pl-7 text-xs"
                                            />
                                        </div>
                                    </div>
                                )}

                                {showFilter && column.filterType === 'text' && (
                                    <div className="space-y-1">
                                        <label
                                            htmlFor={filterInputId}
                                            className="block text-[11px] font-medium text-muted-foreground"
                                        >
                                            Filter value
                                        </label>
                                        <Input
                                            id={filterInputId}
                                            aria-label={`Filter ${column.label} value`}
                                            placeholder={`Filter ${column.label}...`}
                                            value={
                                                typeof filterValue === 'string' ||
                                                typeof filterValue === 'number'
                                                    ? String(filterValue)
                                                    : ''
                                            }
                                            onChange={(event) =>
                                                handleFilterChange(
                                                    column.columnId,
                                                    event.target.value,
                                                )
                                            }
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                )}

                                {showFilter &&
                                    (column.filterType === 'select' ||
                                        column.filterType === 'multi_select') &&
                                    column.filterOptions.length > 0 && (
                                        <div
                                            role="group"
                                            aria-label={`Filter ${column.label} options`}
                                            className="max-h-40 space-y-0.5 overflow-y-auto"
                                        >
                                            {column.filterOptions.map((option) => {
                                                const optionId = `${idPrefix}-${column.columnId}-${String(option.value)}`;
                                                const isChecked = filterValueMatches(
                                                    filterValue,
                                                    option.value,
                                                );

                                                return (
                                                    <div
                                                        key={String(option.value)}
                                                        className="flex items-center gap-2 rounded-sm px-1 py-1 hover:bg-accent"
                                                    >
                                                        <Checkbox
                                                            id={optionId}
                                                            checked={isChecked}
                                                            onCheckedChange={(value) => {
                                                                const next =
                                                                    column.filterType ===
                                                                    'multi_select'
                                                                        ? updateMultiSelectFilterValue(
                                                                              filterValue,
                                                                              option.value,
                                                                              value === true,
                                                                          )
                                                                        : updateSelectFilterValue(
                                                                              filterValue,
                                                                              option.value,
                                                                              value === true,
                                                                          );
                                                                handleFilterChange(
                                                                    column.columnId,
                                                                    next,
                                                                );
                                                            }}
                                                            className="size-3.5"
                                                        />
                                                        <label
                                                            htmlFor={optionId}
                                                            className="flex-1 cursor-pointer truncate text-xs"
                                                        >
                                                            {option.label}
                                                        </label>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                {showFilter && column.filterType === 'boolean' && (
                                    <div
                                        role="group"
                                        aria-label={`Filter ${column.label}`}
                                        className="flex items-center gap-1.5"
                                    >
                                        <Button
                                            type="button"
                                            variant={
                                                booleanValue === 'true' ? 'default' : 'outline'
                                            }
                                            size="sm"
                                            className="h-7 flex-1 text-xs"
                                            aria-pressed={booleanValue === 'true'}
                                            onClick={() =>
                                                handleFilterChange(
                                                    column.columnId,
                                                    booleanValue === 'true' ? undefined : true,
                                                )
                                            }
                                        >
                                            Yes
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={
                                                booleanValue === 'false' ? 'default' : 'outline'
                                            }
                                            size="sm"
                                            className="h-7 flex-1 text-xs"
                                            aria-pressed={booleanValue === 'false'}
                                            onClick={() =>
                                                handleFilterChange(
                                                    column.columnId,
                                                    booleanValue === 'false' ? undefined : false,
                                                )
                                            }
                                        >
                                            No
                                        </Button>
                                    </div>
                                )}
                            </section>
                        );
                    })}
                </div>
            </PopoverContent>
        </Popover>
    );
}
