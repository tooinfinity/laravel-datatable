'use client';

import type { ReactTable, RowData, SortingState } from '@tanstack/react-table';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronDown,
    ChevronUp,
    Plus,
    X,
} from 'lucide-react';
import type { DataTableFeatures } from './table-features';
import { Button } from '../ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';

export interface DataTableSortMenuProps<TData extends RowData = Record<string, unknown>> {
    table: ReactTable<DataTableFeatures, TData>;
    disabled?: boolean;
    align?: 'start' | 'center' | 'end';
    className?: string;
}

export function DataTableSortMenu<TData extends RowData = Record<string, unknown>>({
    table,
    disabled = false,
    align = 'start',
    className,
}: DataTableSortMenuProps<TData>) {
    // Sorting lives on the mutable table state; opt out of React Compiler
    // memoization so the menu reflects sort changes immediately.
    'use no memo';

    const sorting = table.state.sorting;
    const sortableColumns = table
        .getAllLeafColumns()
        .filter((column) => column.getCanSort());
    const columnLabels = new Map(
        sortableColumns.map((column) => [
            column.id,
            typeof column.columnDef.header === 'string'
                ? column.columnDef.header
                : column.id,
        ]),
    );
    const sortedIds = new Set(sorting.map((sort) => sort.id));
    const availableColumns = sortableColumns.filter((column) => !sortedIds.has(column.id));
    const multiSortEnabled = table.options.enableMultiSort !== false;
    const rawMaxSorts = table.options.maxMultiSortColCount;
    const maxSorts =
        typeof rawMaxSorts === 'number' && rawMaxSorts > 0
            ? rawMaxSorts
            : Number.POSITIVE_INFINITY;
    const canAddSort =
        availableColumns.length > 0 &&
        (!multiSortEnabled ? sorting.length === 0 : sorting.length < maxSorts);

    if (sortableColumns.length === 0) {
        return null;
    }

    const updateSorting = (updater: SortingState | ((_old: SortingState) => SortingState)) => {
        table.setSorting(updater);
    };

    const handleAddSort = () => {
        const column = availableColumns[0];

        if (!column) {
            return;
        }

        updateSorting((previous) => {
            const next = {
                id: column.id,
                desc: column.getFirstSortDir() === 'desc',
            };

            if (!multiSortEnabled) {
                return [next];
            }

            return [...previous.filter((sort) => sort.id !== column.id), next].slice(
                0,
                maxSorts,
            );
        });
    };

    const handleToggleDirection = (sortId: string) => {
        updateSorting((previous) =>
            previous.map((sort) =>
                sort.id === sortId ? { ...sort, desc: !sort.desc } : sort,
            ),
        );
    };

    const handleColumnChange = (sortId: string, nextColumnId: string) => {
        updateSorting((previous) =>
            previous.map((sort) => {
                if (sort.id !== sortId) {
                    return sort;
                }

                const nextColumn = table.getColumn(nextColumnId);

                return {
                    id: nextColumnId,
                    desc: nextColumn
                        ? nextColumn.getFirstSortDir() === 'desc'
                        : sort.desc,
                };
            }),
        );
    };

    const handleMove = (sortId: string, direction: -1 | 1) => {
        updateSorting((previous) => {
            const index = previous.findIndex((sort) => sort.id === sortId);
            const targetIndex = index + direction;

            if (index === -1 || targetIndex < 0 || targetIndex >= previous.length) {
                return previous;
            }

            const next = [...previous];
            const [item] = next.splice(index, 1);
            next.splice(targetIndex, 0, item);

            return next;
        });
    };

    const handleRemove = (sortId: string) => {
        updateSorting((previous) => previous.filter((sort) => sort.id !== sortId));
    };

    const handleReset = () => {
        updateSorting([]);
    };

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    className="h-8 gap-1.5 px-2.5 text-xs"
                >
                    <ArrowUpDown
                        className="h-3.5 w-3.5 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span>Sort</span>
                    {sorting.length > 0 && (
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium leading-none text-secondary-foreground">
                            {sorting.length}
                        </span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align={align}
                sideOffset={6}
                className={cn('w-80 p-0', className)}
            >
                <div className="flex items-start justify-between gap-2 border-b px-3 py-2.5">
                    <div>
                        <h3 className="text-sm font-semibold leading-none">Sort</h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                            {sorting.length > 0
                                ? 'Sort rows by one or more columns.'
                                : 'Add a sort to organize rows.'}
                        </p>
                    </div>
                    {sorting.length > 0 && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                            aria-label="Reset sorting"
                            onClick={handleReset}
                        >
                            Reset
                        </Button>
                    )}
                </div>
                <div className="max-h-[320px] space-y-2 overflow-y-auto p-3">
                    {sorting.length > 0 ? (
                        <div role="list" aria-label="Active sorts" className="space-y-2">
                            {sorting.map((sort, index) => {
                                const label = columnLabels.get(sort.id) ?? sort.id;

                                return (
                                    <div
                                        key={sort.id}
                                        role="listitem"
                                        className="flex items-center gap-1.5 rounded-md border bg-background p-1.5"
                                    >
                                        <span
                                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted text-[10px] font-medium text-muted-foreground"
                                            aria-hidden="true"
                                        >
                                            {index + 1}
                                        </span>
                                        <div className="relative min-w-0 flex-1">
                                            <select
                                                aria-label={`${label} sort column`}
                                                value={sort.id}
                                                onChange={(event) =>
                                                    handleColumnChange(sort.id, event.target.value)
                                                }
                                                className="h-7 w-full appearance-none truncate rounded-md border border-input bg-background px-2 pr-6 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
                                            >
                                                {sortableColumns.map((column) => {
                                                    const optionLabel =
                                                        columnLabels.get(column.id) ?? column.id;

                                                    return (
                                                        <option
                                                            key={column.id}
                                                            value={column.id}
                                                            disabled={
                                                                column.id !== sort.id &&
                                                                sortedIds.has(column.id)
                                                            }
                                                        >
                                                            {optionLabel}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                            <ChevronDown
                                                className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-7 gap-1 px-1.5 text-[11px]"
                                            aria-label={`Sort ${label} direction: ${
                                                sort.desc ? 'descending' : 'ascending'
                                            }`}
                                            onClick={() => handleToggleDirection(sort.id)}
                                        >
                                            {sort.desc ? (
                                                <ArrowDown className="h-3 w-3" aria-hidden="true" />
                                            ) : (
                                                <ArrowUp className="h-3 w-3" aria-hidden="true" />
                                            )}
                                            {sort.desc ? 'Desc' : 'Asc'}
                                        </Button>
                                        <div className="flex items-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-6 p-0"
                                                aria-label={`Move ${label} sort up`}
                                                disabled={index === 0}
                                                onClick={() => handleMove(sort.id, -1)}
                                            >
                                                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-6 p-0"
                                                aria-label={`Move ${label} sort down`}
                                                disabled={index === sorting.length - 1}
                                                onClick={() => handleMove(sort.id, 1)}
                                            >
                                                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                            </Button>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                                            aria-label={`Remove ${label} sort`}
                                            onClick={() => handleRemove(sort.id)}
                                        >
                                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                                        </Button>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="rounded-md border border-dashed px-3 py-4 text-center text-xs text-muted-foreground">
                            No sorting applied.
                        </p>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 w-full gap-1.5 text-xs"
                        disabled={!canAddSort}
                        onClick={handleAddSort}
                    >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add sort
                    </Button>
                    {Number.isFinite(maxSorts) && multiSortEnabled && (
                        <p className="text-center text-[10px] text-muted-foreground">
                            Up to {maxSorts} {maxSorts === 1 ? 'sort' : 'sorts'}
                        </p>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
