'use client';

import { type ReactTable, type Column, type RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { renderIcon } from './data-table-icons';
import {
    dataTableDropdownContentClass,
    dataTableDropdownItemClass,
    dataTableDropdownLabelClass,
    dataTableDropdownSeparatorClass,
    dataTableToolbarButtonClass,
} from './data-table-styles';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTableColumnVisibilityProps<TData extends RowData> {
    table: ReactTable<DataTableFeatures, TData>;
}

export function DataTableColumnVisibility<TData extends RowData>({
    table,
}: DataTableColumnVisibilityProps<TData>) {
    // React Compiler (enabled by default in both official Laravel React starter kits)
    // memoizes this component against TanStack's stable `column` object, but
    // `column.getIsVisible()` changes during render. Opt out so the visibility
    // checkbox re-renders when column visibility changes.
    "use no memo";
    const columns = table
        .getAllLeafColumns()
        .filter((column: Column<DataTableFeatures, TData, unknown>) => column.columnDef.meta?.client_only !== true);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className={dataTableToolbarButtonClass}>
                    <span className="shrink-0 text-muted-foreground" aria-hidden="true">
                        {renderIcon('Columns3')}
                    </span>
                    <span>Columns</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className={`${dataTableDropdownContentClass} w-48`} sideOffset={6} align="end">
                <DropdownMenuLabel className={dataTableDropdownLabelClass}>
                    Toggle columns
                </DropdownMenuLabel>
                <DropdownMenuSeparator className={dataTableDropdownSeparatorClass} />
                <div className="max-h-[260px] space-y-0.5 overflow-y-auto p-1">
                    {columns.map((column: Column<DataTableFeatures, TData, unknown>) => (
                        <DropdownMenuCheckboxItem
                            key={column.id}
                            className={dataTableDropdownItemClass}
                            checked={column.getIsVisible()}
                            onCheckedChange={(checked: boolean) => column.toggleVisibility(checked)}
                            onSelect={(event) => event.preventDefault()}
                        >
                            <span
                                aria-hidden="true"
                                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                                    column.getIsVisible()
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-input bg-background'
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
