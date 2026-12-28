'use client';

import React from 'react';
import type { CellContext, RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { renderIcon, STATUS_ICONS, PRIORITY_ICONS, iconKey } from './data-table-icons';

/**
 * Cell renderer for a neutral outlined pill (e.g. a "Type" column).
 *
 * Opted into through column metadata (`badge: true`) rather than inferred from
 * the column name. Category is informational, so the pill stays neutral — it
 * does not compete with the Status column.
 */
export function badgeCell<TData extends RowData>(
    info: CellContext<DataTableFeatures, TData, unknown>
): React.ReactNode {
    const value = info.getValue();

    return (
        <span className="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 text-xs leading-none text-muted-foreground shrink-0">
            {displayValue(value)}
        </span>
    );
}

/**
 * Cell renderer for a status column: semantic icon + label, icon first.
 *
 * The icon is resolved from a single source-of-truth map keyed by the cell
 * value, not inferred from the column name or the filter options. The text
 * label is always rendered beside the icon.
 */
export function statusCell<TData extends RowData>(
    info: CellContext<DataTableFeatures, TData, unknown>
): React.ReactNode {
    const meta = info.column.columnDef.meta as
        | { filter_options?: Array<{ value: string | number; label: string; icon?: string }> }
        | undefined;
    const value = info.getValue();
    const options = meta?.filter_options ?? [];

    const option = options.find((o) => String(o.value) === String(value));
    const label = option?.label ?? displayValue(value);
    const icon = renderIcon(STATUS_ICONS[iconKey(value)]);

    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-xs leading-none text-foreground">
            {icon && (
                <span className="shrink-0 text-muted-foreground" aria-hidden="true">
                    {icon}
                </span>
            )}
            <span>{label}</span>
        </span>
    );
}

/**
 * Cell renderer for a priority column: semantic icon + label, icon first.
 *
 * Direction communicates rank (down = Low, right = Medium, up = High) without
 * colour. The text label is always rendered beside the icon.
 */
export function priorityCell<TData extends RowData>(
    info: CellContext<DataTableFeatures, TData, unknown>
): React.ReactNode {
    const value = info.getValue();
    const icon = renderIcon(PRIORITY_ICONS[iconKey(value)]);

    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-xs leading-none text-foreground">
            {icon && (
                <span className="shrink-0 text-muted-foreground" aria-hidden="true">
                    {icon}
                </span>
            )}
            <span>{displayValue(value)}</span>
        </span>
    );
}

/**
 * Cell renderer for the title column: plain, single-line truncated text.
 *
 * Kept exported for backward compatibility, but no longer auto-selected for a
 * column named `title` — column configuration is explicit now.
 */
export function titleCell<TData extends RowData>(
    info: CellContext<DataTableFeatures, TData, unknown>
): React.ReactNode {
    const value = info.getValue();

    return <span className="truncate">{displayValue(value)}</span>;
}

/** Safely render a cell value as a string without triggering oxlint's
 *  `no-base-to-string` rule on unknown-typed values. Objects without a custom
 *  `toString()` would otherwise stringify to `[object Object]`; JSON-encoding
 *  them is the deterministic fallback.
 */
function displayValue(value: unknown): string {
    if (value === null || value === undefined) {
        return '—';
    }

    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
        return String(value);
    }

    return JSON.stringify(value);
}
