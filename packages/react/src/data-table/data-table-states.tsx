'use client';

import type { ReactNode } from 'react';
import { Skeleton } from './ui/skeleton';
import { TableCell, TableRow } from './ui/table';
import type { DataTableErrors } from './types';

export function DataTableLoading({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
    return (
        <>
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <TableRow key={rowIndex}>
                    {Array.from({ length: columns }).map((__, cellIndex) => (
                        <TableCell key={cellIndex} className="p-4">
                            <Skeleton className="h-4 w-full" />
                            {rowIndex === 0 && cellIndex === 0 && (
                                <span className="sr-only" role="status" aria-label="Loading table results">
                                    Loading results
                                </span>
                            )}
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </>
    );
}

export function DataTableError({ error }: { error: ReactNode | DataTableErrors }) {
    const content = isErrorMap(error)
        ? Object.values(error).filter(Boolean).join(' ')
        : error;

    return (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            {content === null || content === undefined || content === '' ? 'Unable to load table results.' : content}
        </div>
    );
}

function isErrorMap(value: unknown): value is DataTableErrors {
    const prototype = typeof value === 'object' && value !== null ? Object.getPrototypeOf(value) : undefined;

    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value) &&
        (prototype === Object.prototype || prototype === null) &&
        Object.values(value).every((entry) => typeof entry === 'string')
    );
}
