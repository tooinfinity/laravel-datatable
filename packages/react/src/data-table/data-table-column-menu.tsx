'use client';

import { useState } from 'react';
import type { Column, RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTableColumnMenuProps<TData extends RowData> {
    column: Column<DataTableFeatures, TData, unknown>;
}

function columnLabel(column: { id: string; columnDef: { header?: unknown } }): string {
    const header = column.columnDef.header;
    if (typeof header === 'string') {
        return header;
    }
    return column.id;
}

export function DataTableColumnMenu<TData extends RowData>({ column }: DataTableColumnMenuProps<TData>) {
    const [menuOpen, setMenuOpen] = useState(false);
    const canSort = column.getCanSort();
    const isSorted = column.getIsSorted();
    const isVisible = column.getIsVisible();
    const toggleVisibility = (checked: boolean) => column.toggleVisibility(checked);
    const label = columnLabel(column);

    const handleSort = (direction: 'asc' | 'desc' | false) => {
        if (direction === false) {
            column.clearSorting();
        } else {
            column.toggleSorting(direction === 'desc', true);
        }
        setMenuOpen(false);
    };

    return (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-xs text-muted-foreground hover:bg-accent"
                    aria-label={`Column menu for ${label}`}
                    onPointerDown={() => setMenuOpen((prev) => !prev)}
                >
                    <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="1" />
                        <circle cx="12" cy="5" r="1" />
                        <circle cx="12" cy="19" r="1" />
                    </svg>
                </Button>
            </DropdownMenuTrigger>
            {menuOpen && (
                <DropdownMenuContent className="w-48 p-1.5" sideOffset={6} align="end">
                    {canSort ? (
                        <>
                            <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                                Sort {label}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => handleSort(false)}
                                className={`text-xs ${isSorted === false ? 'text-muted-foreground' : ''}`}
                            >
                                Clear sorting
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleSort('asc')}
                                className={`text-xs ${isSorted === 'asc' ? 'text-muted-foreground' : ''}`}
                            >
                                Sort ascending
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => handleSort('desc')}
                                className={`text-xs ${isSorted === 'desc' ? 'text-muted-foreground' : ''}`}
                            >
                                Sort descending
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    ) : undefined}
                    <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                        Visibility
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                        checked={isVisible}
                        onCheckedChange={toggleVisibility}
                        className="text-xs"
                    >
                        Show column
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    );
}
