'use client';

import React from 'react';
import type { CellContext, RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';

/**
 * Cell renderer for columns whose `filterable.options` declare `{label, icon?}`
 * entries (e.g. status, priority). Renders the matching option's icon + label,
 * falling back to the raw value when no option matches.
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

    if (!option) {
        return displayValue(value);
    }

    // This renderer runs once per row, so the common icon-less case renders a
    // plain text node instead of the flex wrapper + label span.
    if (!option.icon) {
        return option.label;
    }

    return (
        <span className="flex items-center gap-1.5 text-xs">
            <span className="shrink-0" aria-hidden="true">
                {renderIcon(option.icon)}
            </span>
            <span>{option.label}</span>
        </span>
    );
}

/**
 * Cell renderer for the title column: an inline type badge (feature / bug /
 * enhancement) read from `row.original.type`, followed by the truncated title.
 */
export function titleCell<TData extends RowData>(
    info: CellContext<DataTableFeatures, TData, unknown>
): React.ReactNode {
    const rawType = (info.row.original as Record<string, unknown> | undefined)?.type;
    const type = typeof rawType === 'string' ? rawType : undefined;
    const value = info.getValue();

    return (
        <div className="flex items-center gap-2 min-w-0">
            {type && (
                <span
                    className="inline-flex items-center rounded-full border border-muted-foreground bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground leading-none shrink-0"
                >
                    {String(type)}
                </span>
            )}
            <span className="truncate">{displayValue(value)}</span>
        </div>
    );
}

// Built once at module load: React elements are immutable, so every cell can
// reuse them instead of recreating all four SVG trees per row.
const STATUS_ICONS: Record<string, React.ReactNode> = {
    'circle-slash': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="m4.93 4.93 14.14 14.14" />
        </svg>
    ),
    'circle-check': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    'arrow-down': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
        </svg>
    ),
    'arrow-up': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="18 15 12 9 6 15" />
        </svg>
    ),
};

/** Renders a small inline icon for a named icon key, with a text fallback. */
function renderIcon(name: string): React.ReactNode {
    return STATUS_ICONS[name] ?? <span className="text-xs" aria-hidden="true">{name}</span>;
}

/**
 * Safely render a cell value as a string without triggering oxlint's
 * `no-base-to-string` rule on unknown-typed values. Objects without a custom
 * `toString()` would otherwise stringify to `[object Object]`; JSON-encoding
 * them is the deterministic fallback.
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
