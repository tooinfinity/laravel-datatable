'use client';

import type { ReactNode } from 'react';
import { TableRow, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

interface DataTableLoadingProps {
    /** Number of visible columns to span in each skeleton row. */
    columns: number;
    /** Number of skeleton rows to render. Defaults to 5. */
    rows?: number;
    /** Replaces the default skeleton rows. */
    children?: ReactNode;
}

export function DataTableLoading({ columns, rows = 5, children }: DataTableLoadingProps) {
    if (children) {
        return <>{children}</>;
    }
    return (
        <>
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <TableRow key={`skeleton-${rowIndex}`}>
                    {Array.from({ length: Math.max(1, columns) }).map((__, cellIndex) => (
                        <TableCell key={cellIndex} className="p-4 align-middle">
                            <Skeleton className="h-4 w-full" />
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </>
    );
}
