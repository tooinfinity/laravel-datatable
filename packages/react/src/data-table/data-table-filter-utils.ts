import type { Column, ReactTable, RowData } from '@tanstack/react-table';
import type { DataTableColumnMeta, DataTableFeatures } from './table-features';

export interface DataTableFilterColumnInfo {
    columnId: string;
    label: string;
    canSearch: boolean;
    canFilter: boolean;
    filterType: NonNullable<DataTableColumnMeta['filter_type']>;
    filterOptions: Array<{ value: string | number; label: string }>;
}

export function isFilterActive(value: unknown): boolean {
    if (Array.isArray(value)) {
        return value.length > 0;
    }

    return value !== '' && value !== null && value !== undefined;
}

export function filterValueCount(value: unknown): number {
    if (Array.isArray(value)) {
        return value.length;
    }

    return isFilterActive(value) ? 1 : 0;
}

/**
 * Compares restored query-string values against typed option values. Array
 * values match when any member corresponds to the option.
 */
export function filterValueMatches(current: unknown, optionValue: string | number): boolean {
    const matches = (value: unknown): boolean => {
        if (value === optionValue) {
            return true;
        }

        if (typeof value === 'string' && typeof optionValue === 'number') {
            return value === String(optionValue);
        }

        if (typeof value === 'number' && typeof optionValue === 'string') {
            return String(value) === optionValue;
        }

        return false;
    };

    if (Array.isArray(current)) {
        return current.some((member) => matches(member));
    }

    return matches(current);
}

/**
 * Normalizes query-string boolean values (`"true"`/`"false"` and
 * `"1"`/`"0"`) to their boolean filter counterparts.
 */
export function normalizeBooleanFilterValue(value: unknown): 'true' | 'false' | undefined {
    if (value === true || value === 'true' || value === '1') {
        return 'true';
    }

    if (value === false || value === 'false' || value === '0') {
        return 'false';
    }

    return undefined;
}

export function updateSelectFilterValue(
    current: unknown,
    optionValue: string | number,
    checked: boolean,
): unknown {
    if (checked) {
        if (Array.isArray(current)) {
            if (current.some((member) => filterValueMatches(member, optionValue))) {
                return current;
            }

            return [...current, optionValue];
        }

        return optionValue;
    }

    if (Array.isArray(current)) {
        const next = current.filter((member) => !filterValueMatches(member, optionValue));

        return next.length > 0 ? next : undefined;
    }

    return filterValueMatches(current, optionValue) ? undefined : current;
}

export function updateMultiSelectFilterValue(
    current: unknown,
    optionValue: string | number,
    checked: boolean,
): unknown {
    if (checked) {
        if (Array.isArray(current)) {
            if (current.some((member) => filterValueMatches(member, optionValue))) {
                return current;
            }

            return [...current, optionValue];
        }

        return [optionValue];
    }

    if (Array.isArray(current)) {
        const next = current.filter((member) => !filterValueMatches(member, optionValue));

        return next.length > 0 ? next : undefined;
    }

    return filterValueMatches(current, optionValue) ? undefined : current;
}

export function getColumnFilterInfo<TData extends RowData>(
    column: Column<DataTableFeatures, TData, unknown>,
): DataTableFilterColumnInfo {
    const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
    const header = column.columnDef.header;
    const label = typeof header === 'string' ? header : column.id;

    return {
        columnId: column.id,
        label,
        canSearch: meta?.searchable === true,
        canFilter: meta?.filterable === true,
        filterType: meta?.filter_type ?? 'text',
        filterOptions: meta?.filter_options ?? [],
    };
}

export function getFilterableColumns<TData extends RowData>(
    table: ReactTable<DataTableFeatures, TData>,
): DataTableFilterColumnInfo[] {
    const columns: DataTableFilterColumnInfo[] = [];

    table.getAllLeafColumns().forEach((column) => {
        const info = getColumnFilterInfo(column);

        if (info.canSearch || info.canFilter) {
            columns.push(info);
        }
    });

    return columns;
}

export function getActiveFilterCount(
    filters: Record<string, unknown>,
    columnSearches: Record<string, string>,
    columns: DataTableFilterColumnInfo[],
): number {
    return columns.reduce((count, column) => {
        const hasSearch = Boolean(columnSearches[column.columnId]);

        return count + filterValueCount(filters[column.columnId]) + (hasSearch ? 1 : 0);
    }, 0);
}
