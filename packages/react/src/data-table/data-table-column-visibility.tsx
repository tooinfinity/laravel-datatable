'use client';

import { type ReactTable, type RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { DataTableViewOptions } from './data-table-view-options';

export interface DataTableColumnVisibilityProps<TData extends RowData = Record<string, unknown>> {
    table: ReactTable<DataTableFeatures, TData>;
}

/**
 * Backwards-compatible column visibility trigger. New code can use
 * `DataTableViewOptions` directly.
 */
export function DataTableColumnVisibility<TData extends RowData = Record<string, unknown>>({
    table,
}: DataTableColumnVisibilityProps<TData>) {
    return (
        <DataTableViewOptions
            table={table}
            triggerText="Columns"
            triggerLabel="Columns"
        />
    );
}
