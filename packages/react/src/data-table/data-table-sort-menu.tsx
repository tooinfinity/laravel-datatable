'use client';

import type { RowData, SortingState, Table } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTableSortRule {
    column: string;
    direction: 'asc' | 'desc';
}

interface DataTableSortMenuProps<TData extends RowData> {
    table: Table<DataTableFeatures, TData>;
    sort: DataTableSortRule[];
    onSortChange: (sorting: SortingState) => void;
}

function columnLabel(column: { id: string; columnDef: { header?: unknown } }, fallback: string): string {
    const header = column.columnDef.header;
    if (typeof header === 'string') {
        return header;
    }
    return fallback;
}

export function DataTableSortMenu<TData extends RowData>({
    table,
    sort,
    onSortChange,
}: DataTableSortMenuProps<TData>) {
    const sortableColumns = table
        .getAllLeafColumns()
        .filter(
            (column) =>
                typeof column.getCanSort === 'function'
                    ? column.getCanSort()
                    : false
        );
    const sortedIds = new Set(sort.map((s) => s.column));
    const unsortedColumns = sortableColumns.filter((column) => !sortedIds.has(column.id));

    const handleRemove = (column: string) => {
        onSortChange(sort.filter((s) => s.column !== column).map((s) => ({ id: s.column, desc: s.direction === 'desc' })));
    };

    const handleClear = () => {
        onSortChange([]);
    };

    const handleAdd = (column: string, direction: 'asc' | 'desc') => {
        onSortChange([
            ...sort.map((s) => ({ id: s.column, desc: s.direction === 'desc' })),
            { id: column, desc: direction === 'desc' },
        ]);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-2 text-xs">
                    <svg
                        className="h-4 w-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="M7 13l4-4 4 4" />
                        <path d="M17 11l-4 4-4-4" />
                    </svg>
                    <span>Sort</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 p-1.5" sideOffset={6} align="end">
                {sort.length > 0 ? (
                    <>
                        <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                            Sorting
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="max-h-[260px] overflow-y-auto space-y-0.5">
                            {sort.map((rule) => {
                                const column = sortableColumns.find((c) => c.id === rule.column);
                                const label = column ? columnLabel(column, rule.column) : rule.column;
                                return (
                                    <div key={rule.column} className="flex items-center gap-2 px-2 py-1 text-xs">
                                        <span className="flex-1 truncate">{label}</span>
                                        <span className="text-[10px] text-muted-foreground">
                                            {rule.direction === 'asc' ? 'Asc' : 'Desc'}
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRemove(rule.column)}
                                            className="h-6 w-6 p-0 text-muted-foreground hover:bg-accent"
                                            aria-label={`Remove ${label} sort`}
                                        >
                                            <svg
                                                className="h-3 w-3"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M18 6L6 18M6 6l12 12" />
                                            </svg>
                                        </Button>
                                    </div>
                                );
                            })}
                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={handleClear}
                                className="w-full h-7 text-xs text-destructive"
                            >
                                Clear all
                            </Button>
                        </div>
                        <DropdownMenuSeparator />
                    </>
                ) : (
                    <>
                        <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                            No sorting applied
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                    </>
                )}
                {unsortedColumns.length > 0 && (
                    <>
                        <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                            Add sort
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="max-h-[260px] overflow-y-auto space-y-0.5">
                            {unsortedColumns.map((column) => {
                                const label = columnLabel(column, column.id);
                                return (
                                    <div key={column.id} className="px-2 py-1.5 text-xs">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="truncate">{label}</span>
                                        </div>
                                        <DropdownMenuItem
                                            role="menuitem"
                                            onClick={() => handleAdd(column.id, 'asc')}
                                            className="text-xs"
                                        >
                                            Ascending
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            role="menuitem"
                                            onClick={() => handleAdd(column.id, 'desc')}
                                            className="text-xs"
                                        >
                                            Descending
                                        </DropdownMenuItem>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
