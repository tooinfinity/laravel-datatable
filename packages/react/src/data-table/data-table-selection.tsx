'use client';

import type { CellContext, ColumnDef, HeaderContext, RowData } from '@tanstack/react-table';
import { Checkbox } from '../ui/checkbox';
import type { DataTableSelectionOptions, DataTableSelectionProp } from './types';
import type { DataTableFeatures } from './table-features';
import { cn } from '@/lib/utils';

export const DATA_TABLE_SELECT_COLUMN_ID = 'select';

export function isDataTableSelectionEnabled<TData extends RowData>(
    selection?: DataTableSelectionProp<TData>,
): boolean {
    return (
        selection === true ||
        (typeof selection === 'object' && selection !== null && selection.enabled !== false)
    );
}

export function getDataTableSelectionOptions<TData extends RowData>(
    selection?: DataTableSelectionProp<TData>,
): DataTableSelectionOptions<TData> {
    if (selection === true) {
        return {};
    }

    if (typeof selection === 'object' && selection !== null) {
        return selection;
    }

    return {};
}

export function getDataTableSelectionColumnId<TData extends RowData>(
    selection?: DataTableSelectionProp<TData>,
): string | null {
    if (!isDataTableSelectionEnabled(selection)) {
        return null;
    }

    return getDataTableSelectionOptions(selection).columnId ?? DATA_TABLE_SELECT_COLUMN_ID;
}

export interface DataTableSelectionProps {
    checked: boolean | 'indeterminate';
    onCheckedChange: (_checked: boolean) => void;
    /** Accessible name for the checkbox. */
    label?: string;
    disabled?: boolean;
    className?: string;
}

/**
 * Checkbox used by the built-in selection column and available for custom
 * selection cells.
 */
export function DataTableSelection({
    checked,
    onCheckedChange,
    label = 'Select row',
    disabled = false,
    className,
}: DataTableSelectionProps) {
    return (
        <Checkbox
            checked={checked}
            disabled={disabled}
            aria-label={label}
            data-slot="data-table-selection"
            onCheckedChange={(value) => onCheckedChange(value === true)}
            className={cn('size-4', className)}
        />
    );
}

export type DataTableSelectColumnOptions<TData extends RowData = Record<string, unknown>> = Omit<
    DataTableSelectionOptions<TData>,
    'enabled'
>;

function DataTableSelectHeader<TData extends RowData>({
    table,
    selectAllLabel,
}: {
    table: HeaderContext<DataTableFeatures, TData, unknown>['table'];
    selectAllLabel: string;
}) {
    const pageRows = table.getRowModel().rows;
    const selectableRows = pageRows.filter((row) => row.getCanSelect());
    const allSelected = selectableRows.length > 0 && table.getIsAllPageRowsSelected();
    const someSelected = selectableRows.length > 0 && table.getIsSomePageRowsSelected();
    const checked: boolean | 'indeterminate' = allSelected
        ? true
        : someSelected
          ? 'indeterminate'
          : false;

    return (
        <div
            className="flex items-center justify-center"
            onClick={(event) => event.stopPropagation()}
        >
            <DataTableSelection
                checked={checked}
                label={selectAllLabel}
                disabled={selectableRows.length === 0}
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(value)}
            />
        </div>
    );
}

function DataTableSelectCell<TData extends RowData>({
    row,
    selectRowLabel,
}: {
    row: CellContext<DataTableFeatures, TData, unknown>['row'];
    selectRowLabel: string | ((_row: TData, _index: number) => string);
}) {
    const label =
        typeof selectRowLabel === 'function'
            ? selectRowLabel(row.original, row.index)
            : selectRowLabel;

    return (
        <div
            className="flex items-center justify-center"
            onClick={(event) => event.stopPropagation()}
        >
            <DataTableSelection
                checked={row.getIsSelected()}
                label={label}
                disabled={!row.getCanSelect()}
                onCheckedChange={(value) => row.toggleSelected(value)}
            />
        </div>
    );
}

/**
 * Builds a checkbox selection column compatible with TanStack Table row
 * selection state. Prefer the `selection` prop on `DataTable` for the common
 * case; use this helper when composing a custom table or column order.
 */
export function getDataTableSelectColumn<TData extends RowData = Record<string, unknown>>({
    columnId = DATA_TABLE_SELECT_COLUMN_ID,
    selectAllLabel = 'Select all',
    selectRowLabel = 'Select row',
    enableHiding = false,
}: DataTableSelectColumnOptions<TData> = {}): ColumnDef<DataTableFeatures, TData, unknown> {
    return {
        id: columnId,
        header: ({ table }) => (
            <DataTableSelectHeader table={table} selectAllLabel={selectAllLabel} />
        ),
        cell: ({ row }) => <DataTableSelectCell row={row} selectRowLabel={selectRowLabel} />,
        enableSorting: false,
        enableGlobalFilter: false,
        enableColumnFilter: false,
        enableHiding,
        meta: {
            client_only: true,
            align: 'center',
        },
    };
}
