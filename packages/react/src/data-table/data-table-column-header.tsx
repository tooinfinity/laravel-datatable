'use client';

import { type Column, type Header, type RowData, flexRender } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { TableHead } from '@/components/ui/table';
import { renderIcon } from './data-table-icons';
import { DATA_TABLE_SELECTION_COLUMN_ID } from './use-data-table';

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
    "use no memo";
    const canSort = column.getCanSort();
    const headerTitle = typeof column.columnDef.header === 'string' ? column.columnDef.header : column.id;
    const isSorted = column.getIsSorted();
    const toggleSorting = column.getToggleSortingHandler();

    // Derive the announced next action from TanStack Table so the label matches
    // the actual toggle behavior for both ascending-first columns (default) and
    // descending-first columns (via column-level `sortDescFirst`). Relying on
    // `getNextSortingOrder()` keeps the label consistent regardless of column
    // configuration.
    const nextSortingOrder = column.getNextSortingOrder();
    const currentState = isSorted === false
        ? 'unsorted'
        : isSorted === 'asc'
            ? 'sorted ascending'
            : 'sorted descending';
    const nextActionText = nextSortingOrder === false
        ? 'Click to clear sorting.'
        : nextSortingOrder === 'desc'
            ? 'Click to sort descending.'
            : 'Click to sort ascending.';
    const sortIndex = column.getSortIndex();
    // 1-based position in the sorting state; only meaningful when sorted.
    const sortPriority = sortIndex === -1 ? undefined : sortIndex + 1;
    const priorityText = sortPriority !== undefined && sortPriority > 1
        ? `Secondary sort, priority ${sortPriority}. `
        : '';

    // Accessible label that communicates the column, its current sorting state,
    // its priority within multi-sort, and the action the next click will perform.
    const ariaLabel = canSort
        ? `Sort by ${headerTitle}, ${priorityText}currently ${currentState}. ${nextActionText}`
        : headerTitle;

    // The selection column is a narrow checkbox gutter.
    if (column.id === DATA_TABLE_SELECTION_COLUMN_ID) {
        return (
            <TableHead
                className="h-10 w-10 px-2 py-2 text-left align-middle"
                scope="col"
            >
                <div className="flex items-center justify-start">
                    {flexRender(column.columnDef.header!, header.getContext())}
                </div>
            </TableHead>
        );
    }

    // All columns are left-aligned per the design (numeric columns included).
    // Alignment metadata is retained for backward compatibility but no longer
    // drives visual alignment.
    const sorted = isSorted !== false;
    const textColor = sorted ? 'text-foreground' : 'text-foreground';
    const iconName = isSorted === 'asc'
        ? 'ChevronUp'
        : isSorted === 'desc'
            ? 'ChevronDown'
            : 'ChevronsUpDown';
    // Keep the unicode glyph as hidden text for backwards-compatible queries,
    // while the visible indicator is the chevron icon.
    const arrowGlyph = isSorted === 'asc' ? '↑' : isSorted === 'desc' ? '↓' : '↕';

    return (
        <TableHead
            className={`h-10 px-4 py-2 text-left align-middle font-medium ${textColor}`}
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
            <div className="flex items-center gap-1 min-w-0 justify-start">
                {canSort ? (
                    <button
                        type="button"
                        onClick={(event) => toggleSorting?.(event)}
                        className={`-mx-2 inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-md px-2 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 ${textColor}`}
                        aria-label={ariaLabel}
                    >
                        <span className={`truncate ${textColor}`}>
                            {flexRender(column.columnDef.header!, header.getContext())}
                        </span>
                        <span
                            className={`ml-0.5 inline-flex shrink-0 items-center ${
                                sorted ? 'text-foreground' : 'text-muted-foreground'
                            }`}
                            aria-hidden="true"
                        >
                            {renderIcon(iconName)}
                        </span>
                        <span className="sr-only" aria-hidden="true">{arrowGlyph}</span>
                    </button>
                ) : (
                    <span className={`truncate text-sm font-medium ${textColor}`}>
                        {flexRender(column.columnDef.header!, header.getContext())}
                    </span>
                )}
            </div>
        </TableHead>
    );
}
