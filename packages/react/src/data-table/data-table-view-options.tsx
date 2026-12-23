'use client';

import { type ReactTable, type Column, type RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTableViewOptionsProps<TData extends RowData = Record<string, unknown>> {
    table: ReactTable<DataTableFeatures, TData>;
}

/**
 * Column visibility checklist, exposed as the "View" button. Toggles which
 * server columns are rendered in the table.
 */
export function DataTableViewOptions<TData extends RowData = Record<string, unknown>>({
    table,
}: DataTableViewOptionsProps<TData>) {
    // React Compiler (enabled by default in both official Laravel React starter kits)
    // memoizes this component against TanStack's stable `table` object, but
    // `column.getIsVisible()` changes during render. Opt out so the visibility
    // checkbox re-renders when column visibility changes.
    "use no memo";
    const columns = table
        .getAllLeafColumns()
        .filter((column: Column<DataTableFeatures, TData, unknown>) => column.columnDef.meta?.client_only !== true);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 gap-2 text-xs text-foreground hover:bg-accent">
                    <svg
                        className="h-4 w-4 text-muted-foreground"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>View</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48 p-1.5" sideOffset={6} align="end">
                <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                    Toggle columns
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-[260px] overflow-y-auto space-y-0.5">
                    {columns.map((column: Column<DataTableFeatures, TData, unknown>) => (
                        <DropdownMenuCheckboxItem
                            key={column.id}
                            className="flex items-center gap-2 px-2 py-1 text-sm cursor-pointer rounded-sm hover:bg-accent"
                            checked={column.getIsVisible()}
                            onCheckedChange={(checked: boolean) => column.toggleVisibility(checked)}
                            onSelect={(event) => event.preventDefault()}
                        >
                            <span
                                aria-hidden="true"
                                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-primary ${
                                    column.getIsVisible() ? 'bg-primary text-primary-foreground' : 'bg-transparent'
                                }`}
                            >
                                {column.getIsVisible() && (
                                    <svg className="h-3 w-3" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                        <path d="m3.5 8 3 3 6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                )}
                            </span>
                            <span className="truncate">{column.columnDef.header as string}</span>
                        </DropdownMenuCheckboxItem>
                    ))}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
