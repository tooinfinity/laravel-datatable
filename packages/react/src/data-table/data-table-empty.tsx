'use client';

import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';
import { TableRow, TableCell } from '../ui/table';

interface DataTableEmptyProps {
    columns: number;
    /** Replaces the default empty state message. */
    children?: ReactNode;
}

export function DataTableEmpty({ columns, children }: DataTableEmptyProps) {
    return (
        <TableRow className="hover:bg-transparent">
            <TableCell
                colSpan={Math.max(1, columns)}
                className="h-32 text-center text-muted-foreground"
            >
                <div className="flex flex-col items-center justify-center gap-1.5 py-6">
                    {children ?? (
                        <>
                            <div className="mb-1 rounded-full bg-muted p-2.5 text-muted-foreground">
                                <SearchX className="h-5 w-5" aria-hidden="true" />
                            </div>
                            <p className="text-sm font-medium text-foreground">No results found</p>
                            <p className="text-xs text-muted-foreground">
                                No records match your search or active filter criteria.
                            </p>
                        </>
                    )}
                </div>
            </TableCell>
        </TableRow>
    );
}
