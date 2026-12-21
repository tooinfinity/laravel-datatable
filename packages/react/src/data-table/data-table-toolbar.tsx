'use client';

import React, { type ReactNode, useState, useMemo } from 'react';
import { type ReactTable, type RowData } from '@tanstack/react-table';
import { Search, X } from 'lucide-react';
import type { DataTableColumnMeta, DataTableFeatures } from './table-features';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuCheckboxItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
} from '../ui/dropdown-menu';
import { DataTableFilterMenu } from './data-table-filter-menu';
import { DataTableSortMenu } from './data-table-sort-menu';
import { DataTableViewOptions } from './data-table-view-options';
import {
    filterValueCount,
    filterValueMatches,
    getFilterableColumns,
    normalizeBooleanFilterValue,
    updateMultiSelectFilterValue,
    updateSelectFilterValue,
} from './data-table-filter-utils';

export interface DataTableToolbarProps<TData extends RowData = Record<string, unknown>> {
    table?: ReactTable<DataTableFeatures, TData>;
    search: string;
    onSearchChange: (_value: string) => void;
    perPage?: number;
    onPerPageChange?: (_value: number) => void;
    perPageOptions?: number[];
    isFiltered?: boolean;
    onReset?: () => void;
    children?: ReactNode;
    /** Active per-column filters keyed by column id. */
    filters?: Record<string, unknown>;
    /** Active per-column searches keyed by column id. */
    columnSearches?: Record<string, string>;
    /** Fired when a per-column filter value changes. */
    onFilterChange?: (_column: string, _value: unknown) => void;
    /** Fired when a per-column search value changes. */
    onColumnSearchChange?: (_column: string, _value: string) => void;
    /** Fired when a per-column filter or search is cleared. */
    onClearFilter?: (_column: string, _clearSearch: boolean) => void;
}

export interface DataTableFilterChipProps {
    columnId: string;
    label: string;
    filterValue: unknown;
    searchValue: string;
    filterType: DataTableColumnMeta['filter_type'];
    filterOptions: Array<{ value: string | number; label: string }>;
    canSearch: boolean;
    canFilter: boolean;
    onFilterChange: (_column: string, _value: unknown) => void;
    onColumnSearchChange: (_column: string, _value: string) => void;
    onClearFilter: (_column: string, _clearSearch: boolean) => void;
}

/**
 * Per-column filter dropdown retained for backwards compatibility. The default
 * toolbar now uses the compact `DataTableFilterMenu`; consumers can still use
 * this component directly.
 */
export function DataTableFilterChip({
    columnId,
    label,
    filterValue,
    searchValue,
    filterType,
    filterOptions,
    canSearch,
    canFilter,
    onFilterChange,
    onColumnSearchChange,
    onClearFilter,
}: DataTableFilterChipProps) {
    const [menuOpen, setMenuOpen] = useState<boolean>(false);

    const activeCount = filterValueCount(filterValue) + (searchValue ? 1 : 0);

    // Toggles a checkbox menu option using the next checked state supplied by
    // `DropdownMenuCheckboxItem`. Selecting adds the option; deselecting removes
    // it from an array value or clears a scalar value, preserving any other
    // selected array members.
    const handleFilterCheckboxChange = (value: string | number, checked: boolean) => {
        const next = updateSelectFilterValue(filterValue, value, checked);

        if (next !== filterValue) {
            onFilterChange(columnId, next);
        }

        setMenuOpen(false);
    };

    // Toggles a multi_select checkbox option while keeping the dropdown open so
    // the user can keep selecting or deselecting multiple options. Selecting
    // appends the option to the array; deselecting removes only that option.
    const handleMultiSelectCheckboxChange = (value: string | number, checked: boolean) => {
        const next = updateMultiSelectFilterValue(filterValue, value, checked);

        if (next !== filterValue) {
            onFilterChange(columnId, next);
        }

        // Intentionally do not close the menu: multi-selection toggles should
        // keep the dropdown open until the user explicitly closes it.
    };

    const handleFilterBooleanChange = (value: boolean) => {
        onFilterChange(columnId, value);
        setMenuOpen(false);
    };

    const handleFilterTextChange = (value: string) => {
        onFilterChange(columnId, value);
    };

    const handleColumnSearchChange = (value: string) => {
        onColumnSearchChange(columnId, value);
    };

    const handleClearFilter = () => {
        onClearFilter(columnId, Boolean(canSearch && searchValue));
        setMenuOpen(false);
    };

    const booleanValue = normalizeBooleanFilterValue(filterValue);

    return (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-2.5 text-xs text-foreground hover:bg-accent"
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                >
                    {activeCount > 0 ? `${label} • ${activeCount} selected` : label}
                </Button>
            </DropdownMenuTrigger>
            {menuOpen && (
                <DropdownMenuContent className="w-60 p-2" align="end" sideOffset={6}>
                    <DropdownMenuLabel className="px-1 text-xs font-semibold text-muted-foreground">
                        Filter {label}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {canSearch && (
                        <div className="space-y-1.5 p-1">
                            <label
                                className="block text-[11px] font-medium text-muted-foreground"
                                htmlFor={`toolbar-column-search-${columnId}`}
                            >
                                Search {label}
                            </label>
                            <Input
                                id={`toolbar-column-search-${columnId}`}
                                placeholder={`Search ${label}...`}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                    handleColumnSearchChange(e.target.value)
                                }
                                value={searchValue}
                                className="h-7 text-xs"
                            />
                        </div>
                    )}

                    {canFilter && filterType === 'select' && filterOptions.length > 0 && (
                        <div className="max-h-[200px] space-y-0.5 overflow-y-auto p-1">
                            {filterOptions.map((option) => (
                                <DropdownMenuCheckboxItem
                                    key={option.value}
                                    checked={filterValueMatches(filterValue, option.value)}
                                    onCheckedChange={(checked) => {
                                        handleFilterCheckboxChange(option.value, checked);
                                    }}
                                    className={`cursor-pointer px-2 py-1 text-xs ${
                                        filterValueMatches(filterValue, option.value)
                                            ? 'bg-primary/10 font-medium text-primary'
                                            : ''
                                    }`}
                                >
                                    <span className="truncate">{option.label}</span>
                                </DropdownMenuCheckboxItem>
                            ))}
                        </div>
                    )}

                    {canFilter && filterType === 'multi_select' && filterOptions.length > 0 && (
                        <div className="max-h-[200px] space-y-0.5 overflow-y-auto p-1">
                            {filterOptions.map((option) => (
                                <DropdownMenuCheckboxItem
                                    key={option.value}
                                    checked={filterValueMatches(filterValue, option.value)}
                                    onSelect={(event) => event.preventDefault()}
                                    onCheckedChange={(checked) => {
                                        handleMultiSelectCheckboxChange(option.value, checked);
                                    }}
                                    className={`cursor-pointer px-2 py-1 text-xs ${
                                        filterValueMatches(filterValue, option.value)
                                            ? 'bg-primary/10 font-medium text-primary'
                                            : ''
                                    }`}
                                >
                                    <span className="truncate">{option.label}</span>
                                </DropdownMenuCheckboxItem>
                            ))}
                        </div>
                    )}

                    {canFilter && filterType === 'boolean' && (
                        <DropdownMenuRadioGroup
                            value={booleanValue}
                            onValueChange={(value) => {
                                handleFilterBooleanChange(value === 'true');
                            }}
                            className="space-y-0.5 p-1"
                        >
                            <DropdownMenuRadioItem
                                value="true"
                                className={`cursor-pointer px-2 py-1 text-xs ${
                                    booleanValue === 'true'
                                        ? 'bg-primary/10 font-medium text-primary'
                                        : ''
                                }`}
                            >
                                <span className="truncate">Yes</span>
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem
                                value="false"
                                className={`cursor-pointer px-2 py-1 text-xs ${
                                    booleanValue === 'false'
                                        ? 'bg-primary/10 font-medium text-primary'
                                        : ''
                                }`}
                            >
                                <span className="truncate">No</span>
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    )}

                    {canFilter && filterType === 'text' && (
                        <div className="space-y-1.5 p-1">
                            <label
                                className="block text-[11px] font-medium text-muted-foreground"
                                htmlFor={`toolbar-filter-value-${columnId}`}
                            >
                                Filter value
                            </label>
                            <Input
                                id={`toolbar-filter-value-${columnId}`}
                                aria-label={`Filter ${label} value`}
                                placeholder={`Filter ${label}...`}
                                value={typeof filterValue === 'string' ? filterValue : ''}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                                    handleFilterTextChange(e.target.value)
                                }
                                className="h-7 text-xs"
                            />
                        </div>
                    )}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={handleClearFilter}
                        className="cursor-pointer rounded px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"
                    >
                        Clear filter
                    </DropdownMenuItem>
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    );
}

export function DataTableToolbar<TData extends RowData = Record<string, unknown>>({
    table,
    search,
    onSearchChange,
    perPage,
    onPerPageChange,
    perPageOptions,
    isFiltered,
    onReset,
    children,
    filters = {},
    columnSearches = {},
    onFilterChange = () => {},
    onColumnSearchChange = () => {},
    onClearFilter = () => {},
}: DataTableToolbarProps<TData>) {
    const filterableColumns = useMemo(
        () => (table ? getFilterableColumns(table) : []),
        [table],
    );

    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="relative w-full min-w-[160px] sm:w-[220px] lg:w-[260px]">
                    <Search
                        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        placeholder="Search..."
                        value={search}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            onSearchChange(e.target.value)
                        }
                        className="h-8 w-full pl-8 text-xs"
                        aria-label="Global search"
                    />
                </div>
                {table && filterableColumns.length > 0 && (
                    <DataTableFilterMenu
                        table={table}
                        filters={filters}
                        columnSearches={columnSearches}
                        onFilterChange={onFilterChange}
                        onColumnSearchChange={onColumnSearchChange}
                        onClearFilter={onClearFilter}
                        onResetFilters={onReset}
                    />
                )}
                {table && <DataTableSortMenu table={table} />}
                {isFiltered && onReset && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onReset}
                        className="h-8 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground lg:px-3"
                        aria-label="Reset filters"
                    >
                        Reset
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                )}
                {children}
            </div>
            <div className="flex items-center gap-2">
                {table && <DataTableViewOptions table={table} />}
                {!table &&
                    perPage !== undefined &&
                    onPerPageChange &&
                    perPageOptions &&
                    perPageOptions.length > 0 && (
                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="per-page"
                                className="text-xs text-muted-foreground whitespace-nowrap"
                            >
                                Show
                            </label>
                            <Select
                                value={String(perPage)}
                                onValueChange={(value: string) => onPerPageChange(Number(value))}
                            >
                                <SelectTrigger id="per-page" className="h-8 w-[80px] text-xs">
                                    <SelectValue placeholder="Per page" />
                                </SelectTrigger>
                                <SelectContent side="bottom">
                                    {perPageOptions.map((option) => (
                                        <SelectItem key={String(option)} value={String(option)}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                                per page
                            </span>
                        </div>
                    )}
            </div>
        </div>
    );
}
