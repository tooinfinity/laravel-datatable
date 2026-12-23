'use client';

import type { ColumnDef, Row, RowData, RowSelectionState, Table } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { Checkbox } from '@/components/ui/checkbox';

interface DataTableSelectionHeaderProps<TData extends RowData> {
    visibleRows: Row<DataTableFeatures, TData>[];
    onRowSelectionChange: (updater: (_prev: RowSelectionState) => RowSelectionState) => void;
}

export function DataTableSelectionHeader<TData extends RowData>({
    visibleRows,
    onRowSelectionChange,
}: DataTableSelectionHeaderProps<TData>) {
    const selectedCount = visibleRows.filter((row) => row.getIsSelected()).length;
    const allSelected = selectedCount > 0 && selectedCount === visibleRows.length;

    const handleSelectAll = () => {
        onRowSelectionChange((prev) => {
            const next = { ...prev };
            if (allSelected) {
                visibleRows.forEach((row) => {
                    delete next[row.id];
                });
            } else {
                visibleRows.forEach((row) => {
                    next[row.id] = true;
                });
            }
            return next;
        });
    };

    return (
        <Checkbox
            checked={allSelected}
            onCheckedChange={handleSelectAll}
            aria-label={
                selectedCount === visibleRows.length && visibleRows.length > 0
                    ? 'Deselect all rows on this page'
                    : `Select all ${visibleRows.length} rows on this page`
            }
        />
    );
}

interface DataTableSelectionCellProps<TData extends RowData> {
    row: Row<DataTableFeatures, TData>;
}

export function DataTableSelectionCell<TData extends RowData>({ row }: DataTableSelectionCellProps<TData>) {
    const label = typeof row.original === 'object' && row.original !== null && 'name' in row.original
        ? String((row.original as Record<string, unknown>).name)
        : `row ${row.index}`;

    return (
        <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked)}
            aria-label={`Select ${label}`}
        />
    );
}

/**
 * Builds a TanStack Table column definition for row selection.
 *
 * The header renders a select-all checkbox for the current page; each cell
 * renders a per-row checkbox. The column is excluded from sorting, filtering,
 * and the column visibility menu.
 */
export function buildSelectionColumn<TData extends RowData>({
    table,
    onRowSelectionChange,
}: {
    table: Table<DataTableFeatures, TData>;
    onRowSelectionChange: (updater: (_prev: RowSelectionState) => RowSelectionState) => void;
}): ColumnDef<DataTableFeatures, TData, unknown> {
    return {
        id: '__selection',
        header: () => (
            <DataTableSelectionHeader<TData>
                visibleRows={table.getRowModel().rows}
                onRowSelectionChange={onRowSelectionChange}
            />
        ),
        cell: (cell) => <DataTableSelectionCell<TData> row={cell.row} />,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        meta: {
            client_only: true,
        },
    } as ColumnDef<DataTableFeatures, TData, unknown>;
}
