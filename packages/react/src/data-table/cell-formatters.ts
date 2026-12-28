'use client';

import { createElement, type ReactNode } from 'react';
import type { CellContext, RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';

/**
 * Default cell value formatter.
 * Handles booleans, null/undefined, objects, arrays, and other types.
 */
export function formatCellValue(value: unknown): ReactNode {
    if (value === null || value === undefined) {
        return '—';
    }

    if (typeof value === 'boolean') {
        return value ? 'Yes' : 'No';
    }

    if (typeof value === 'object') {
        try {
            const json = JSON.stringify(value);
            // Truncate long JSON strings
            return json.length > 100 ? json.slice(0, 100) + '…' : json;
        } catch {
            return Object.prototype.toString.call(value);
        }
    }

    // Primitives (string, number, bigint, symbol) are valid React nodes
    return value as ReactNode;
}

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/;

/**
 * Formats an ISO timestamp as a full month-name date (e.g. December 21, 2026).
 * Returns null when the string is not a valid ISO timestamp.
 */
function formatIsoDate(value: string): string | null {
    if (!ISO_DATE_TIME.test(value)) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}

/**
 * Default cell renderer that uses formatCellValue.
 * Can be overridden by providing a custom cell formatter in the column definition.
 */
export function defaultCellFormatter<TData extends RowData>(
    info: CellContext<DataTableFeatures, TData, unknown>
): ReactNode {
    const value = info.getValue();

    if (typeof value === 'string') {
        const formattedDate = formatIsoDate(value);

        if (formattedDate) {
            return createElement(
                'span',
                { className: 'whitespace-nowrap' },
                formattedDate
            );
        }
    }

    return formatCellValue(value);
}
