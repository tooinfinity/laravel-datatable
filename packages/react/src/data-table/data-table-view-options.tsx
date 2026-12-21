'use client';

import type { Column, ReactTable, RowData } from '@tanstack/react-table';
import { Settings2 } from 'lucide-react';
import type { DataTableFeatures } from './table-features';
import { Button } from '../ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { cn } from '@/lib/utils';

export interface DataTableViewOptionsProps<TData extends RowData = Record<string, unknown>> {
    table: ReactTable<DataTableFeatures, TData>;
    disabled?: boolean;
    align?: 'start' | 'center' | 'end';
    /** Visible trigger text. Defaults to `View`. */
    triggerText?: string;
    /** Accessible name for the trigger. Defaults to `View columns`. */
    triggerLabel?: string;
    className?: string;
}

export function DataTableViewOptions<TData extends RowData = Record<string, unknown>>({
    table,
    disabled = false,
    align = 'end',
    triggerText = 'View',
    triggerLabel = 'View columns',
    className,
}: DataTableViewOptionsProps<TData>) {
    // React Compiler memoizes against the stable table/column objects even
    // though visibility changes during render. Opt out so checkmarks update.
    'use no memo';

    const columns = table
        .getAllLeafColumns()
        .filter(
            (column: Column<DataTableFeatures, TData, unknown>) =>
                column.columnDef.meta?.client_only !== true && column.getCanHide(),
        );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled || columns.length === 0}
                    className={cn('h-8 gap-1.5 px-2.5 text-xs', className)}
                    aria-label={triggerLabel}
                >
                    <Settings2
                        className="h-3.5 w-3.5 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <span>{triggerText}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48 p-1.5" sideOffset={6} align={align}>
                <DropdownMenuLabel className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                    Toggle columns
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="-mx-1.5 my-1 h-px bg-border" />
                <div className="max-h-[280px] space-y-0.5 overflow-y-auto">
                    {columns.map((column: Column<DataTableFeatures, TData, unknown>) => {
                        const label =
                            typeof column.columnDef.header === 'string'
                                ? column.columnDef.header
                                : column.id;

                        return (
                            <DropdownMenuCheckboxItem
                                key={column.id}
                                className="cursor-pointer text-xs"
                                checked={column.getIsVisible()}
                                onCheckedChange={(checked: boolean) =>
                                    column.toggleVisibility(checked)
                                }
                                onSelect={(event) => event.preventDefault()}
                            >
                                <span className="truncate">{label}</span>
                            </DropdownMenuCheckboxItem>
                        );
                    })}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
