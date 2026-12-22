'use client';

import type { ReactNode } from 'react';
import { TableRow, TableCell } from '@/components/ui/table';
import { Button } from '@/components/ui/button';

function errorMessage(error: unknown): string {
    if (error === null || error === undefined) {
        return 'An unexpected error occurred while loading the table.';
    }
    if (typeof error === 'string') {
        return error;
    }
    if (typeof error === 'object') {
        const record = error as Record<string, unknown>;
        const firstValue = Object.values(record)[0];
        if (typeof firstValue === 'string' && firstValue) {
            return firstValue;
        }
        if (Array.isArray(firstValue) && typeof firstValue[0] === 'string') {
            return String(firstValue[0]);
        }
        return 'An unexpected error occurred while loading the table.';
    }
    return String(error);
}

interface DataTableErrorProps {
    /** Number of visible columns to span in the error row. */
    columns: number;
    /** The error to display. */
    error: unknown;
    /** Optional retry action. */
    onRetry?: () => void;
    /** Replaces the default error message. */
    children?: ReactNode;
}

export function DataTableError({ columns, error, onRetry, children }: DataTableErrorProps) {
    return (
        <TableRow>
            <TableCell colSpan={Math.max(1, columns)} className="h-32 text-center text-muted-foreground">
                <div className="flex flex-col items-center justify-center gap-1.5 py-6">
                    {children ?? (
                        <>
                            <div className="rounded-full bg-muted p-2.5 text-muted-foreground mb-1">
                                <svg
                                    className="h-5 w-5"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.5"
                                    stroke="currentColor"
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0Z"
                                    />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-foreground">Something went wrong</p>
                            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                                {errorMessage(error)}
                            </p>
                            {onRetry && (
                                <Button variant="outline" size="sm" onClick={onRetry}>
                                    Retry
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </TableCell>
        </TableRow>
    );
}
