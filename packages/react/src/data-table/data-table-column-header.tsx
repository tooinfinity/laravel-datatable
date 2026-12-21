'use client';

import { type Column, type Header, type RowData, flexRender } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { DataTableFeatures } from './table-features';
import { Button } from '../ui/button';
import { TableHead } from '../ui/table';

interface DataTableColumnHeaderProps<TData extends RowData> {
    header: Header<DataTableFeatures, TData, unknown>;
    column: Column<DataTableFeatures, TData, unknown>;
}

export function DataTableColumnHeader<TData extends RowData>({
    header,
    column,
}: DataTableColumnHeaderProps<TData>) {
    // React Compiler (enabled by default in both official Laravel React starter kits)
    // memoizes this component against TanStack's stable `column` object, but
    // `column.getIsSorted()` changes during render. Opt out so the sort arrow
    // re-renders when the sort state changes.
    'use no memo';
    const canSort = column.getCanSort();
    const headerTitle =
        typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id;
    const isSorted = column.getIsSorted();
    const toggleSorting = column.getToggleSortingHandler();

    // Derive the announced next action from TanStack Table so the label matches
    // the actual toggle behavior for both ascending-first columns (default) and
    // descending-first columns (via column-level `sortDescFirst`). Relying on
    // `getNextSortingOrder()` keeps the label consistent regardless of column
    // configuration.
    const nextSortingOrder = column.getNextSortingOrder();
    const currentState =
        isSorted === false
            ? 'unsorted'
            : isSorted === 'asc'
              ? 'sorted ascending'
              : 'sorted descending';
    const nextActionText =
        nextSortingOrder === false
            ? 'Click to clear sorting.'
            : nextSortingOrder === 'desc'
              ? 'Click to sort descending.'
              : 'Click to sort ascending.';
    const sortIndex = column.getSortIndex();
    // 1-based position in the sorting state; only meaningful when sorted.
    const sortPriority = sortIndex === -1 ? undefined : sortIndex + 1;
    const priorityText =
        sortPriority !== undefined && sortPriority > 1
            ? `Secondary sort, priority ${sortPriority}. `
            : '';

    // Accessible label that communicates the column, its current sorting state,
    // its priority within multi-sort, and the action the next click will perform.
    const ariaLabel = canSort
        ? `Sort by ${headerTitle}, ${priorityText}currently ${currentState}. ${nextActionText}`
        : headerTitle;

    // Column alignment, defaulting to left for backward compatibility.
    const align = (column.columnDef.meta?.align ?? 'left') as 'left' | 'center' | 'right';

    // Explicit Tailwind class mappings; never dynamically constructed class names.
    const textAlign = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
    }[align];
    const justify = {
        left: 'justify-start',
        center: 'justify-center',
        right: 'justify-end',
    }[align];
    const sortState = isSorted === false ? 'unsorted' : isSorted;

    return (
        <TableHead
            className={`px-3 py-2 ${textAlign} align-middle text-xs font-medium text-muted-foreground`}
            scope="col"
            aria-sort={
                // Apply aria-sort to the primary sorted column only. Omit the
                // attribute from secondary and unsorted sortable columns so
                // screen readers announce a single sort state at a time, per
                // WAI-ARIA / MDN guidance. Multi-sort priority and state are
                // communicated through the accessible label instead.
                canSort && column.getSortIndex() === 0
                    ? isSorted === 'asc'
                        ? 'ascending'
                        : 'descending'
                    : undefined
            }
        >
            <div className={`flex min-w-0 items-center gap-1 ${justify}`}>
                {canSort ? (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(event) => toggleSorting?.(event)}
                        className={
                            align === 'left'
                                ? '-ml-2 h-7 gap-1 px-2 text-xs font-medium hover:bg-accent data-[state=open]:bg-accent'
                                : 'h-7 gap-1 px-2 text-xs font-medium hover:bg-accent data-[state=open]:bg-accent'
                        }
                        aria-label={ariaLabel}
                    >
                        <span className="truncate">
                            {flexRender(column.columnDef.header!, header.getContext())}
                        </span>
                        <span
                            className="flex shrink-0 items-center gap-0.5"
                            data-sort-state={sortState}
                            aria-hidden="true"
                        >
                            {isSorted === 'asc' ? (
                                <ArrowUp className="h-3.5 w-3.5" />
                            ) : isSorted === 'desc' ? (
                                <ArrowDown className="h-3.5 w-3.5" />
                            ) : (
                                <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground/60" />
                            )}
                            {sortPriority !== undefined && sortPriority > 1 && (
                                <span className="rounded bg-secondary px-1 text-[10px] font-medium leading-4 text-secondary-foreground">
                                    {sortPriority}
                                </span>
                            )}
                        </span>
                    </Button>
                ) : (
                    <span className="truncate text-xs font-medium">
                        {flexRender(column.columnDef.header!, header.getContext())}
                    </span>
                )}
            </div>
        </TableHead>
    );
}
