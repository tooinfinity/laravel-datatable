'use client';

import React, { type ReactNode, useId, useMemo, useState } from 'react';
import type { Column, ReactTable, RowData, RowSelectionState } from '@tanstack/react-table';
import type { DataTableColumnMeta, DataTableFeatures } from './table-features';
import { DataTableSearch } from './data-table-search';
import { DataTableFilterButton } from './data-table-filter-button';
import { DataTableSortMenu } from './data-table-sort-menu';
import { DataTableViewOptions } from './data-table-view-options';
import { DataTableBulkActions } from './data-table-bulk-actions';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';

export interface DataTableToolbarProps<TData extends RowData = Record<string, unknown>> {
    /** The TanStack table instance (used to derive filterable columns). */
    table?: ReactTable<DataTableFeatures, TData>;
    /** Current global search value. */
    search: string;
    /** Fired on search input change (consumer debounces and reloads). */
    onSearchChange: (_value: string) => void;
    /** Active per-column filters keyed by column id. */
    filters?: Record<string, unknown>;
    /** Current per-column searches keyed by column id. */
    columnSearches?: Record<string, string>;
    /** Fired when a per-column filter value changes. */
    onFilterChange?: (_column: string, _value: unknown) => void;
    /** Fired when a per-column filter is cleared. */
    onClearFilter?: (_column: string, _clearSearch?: boolean) => void;
    /** Fired when a per-column search value changes. */
    onColumnSearchChange?: (_column: string, _value: string) => void;
    /** Maximum number of concurrent sorts (from server config, for the Sort badge). */
    maxSorts?: number;
    /** Fired when the effective sort list changes (column + direction). */
    onSortChange?: (_sorts: Array<{ column: string; direction: 'asc' | 'desc' }>) => void;
    /** Currently selected row ids (drives the bulk actions slot). */
    rowSelection?: RowSelectionState;
    /** Fired when a bulk action is triggered. */
    onBulkAction?: (_action: string, _rowIds: string[]) => void;
    /** Available bulk actions. Defaults to a single "Delete selected" action. */
    bulkActions?: Array<{ name: string; label: string }>;
    /** Extra content rendered in the toolbar's left group. */
    children?: ReactNode;
}

/**
 * Default toolbar layout matching the reference design:
 *
 *   Left group:  [Search] [+Filter] [+Filter] ... [Bulk actions when selected]
 *   Right group: [Sort ▼ badge] [View ▼]
 *
 * Every piece is driven by the column meta declared on the server.
 */
export function DataTableToolbar<TData extends RowData = Record<string, unknown>>({
    table,
    search,
    onSearchChange,
    filters = {},
    columnSearches = {},
    onFilterChange = () => {},
    onClearFilter = () => {},
    onColumnSearchChange = () => {},
    maxSorts = 10,
    onSortChange = () => {},
    rowSelection = {},
    onBulkAction,
    bulkActions,
    children,
}: DataTableToolbarProps<TData>) {
    const filterableColumns = useMemo<Column<DataTableFeatures, TData, unknown>[]>(() => {
        if (!table) {
            return [];
        }
        return table.getAllLeafColumns().filter(
            (column: Column<DataTableFeatures, TData, unknown>) =>
                (column.columnDef.meta as DataTableColumnMeta | undefined)?.filterable === true
        );
    }, [table]);

    const searchableColumns = useMemo<Column<DataTableFeatures, TData, unknown>[]>(() => {
        if (!table) {
            return [];
        }
        return table.getAllLeafColumns().filter(
            (column: Column<DataTableFeatures, TData, unknown>) =>
                (column.columnDef.meta as DataTableColumnMeta | undefined)?.searchable === true
        );
    }, [table]);

    const filterableColumnIds = new Set(filterableColumns.map((column) => column.id));
    // Searchable columns that are not filterable have no filter button, so they
    // still need a visible column-search control and a way to clear it.
    const searchableOnlyColumns = searchableColumns.filter(
        (column) => !filterableColumnIds.has(column.id)
    );

    const hasSelection = Object.values(rowSelection).some((selected) => selected === true);
    // Instance-specific prefix so column-search input/label ids do not collide
    // when more than one table is rendered on the same page.
    const id = useId();

    return (
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                <DataTableSearch
                    value={search}
                    onChange={onSearchChange}
                    placeholder="Search titles..."
                    ariaLabel="Search titles"
                />
                {filterableColumns.map((column) => {
                    const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
                    return (
                        <DataTableFilterButton
                            key={column.id}
                            column={column}
                            filterValue={filters[column.id]}
                            searchValue={columnSearches[column.id] ?? ''}
                            canSearch={meta?.searchable === true}
                            onColumnSearchChange={onColumnSearchChange}
                            onFilterChange={onFilterChange}
                            onClearFilter={onClearFilter}
                        />
                    );
                })}
                {searchableOnlyColumns.map((column) => {
                    const label =
                        typeof column.columnDef.header === 'string'
                            ? (column.columnDef.header as string)
                            : column.id;
                    const value = columnSearches[column.id] ?? '';
                    return (
                        <div key={column.id} className="flex items-center gap-1.5">
                            <label
                                className="block text-[11px] font-medium text-muted-foreground"
                                htmlFor={`${id}-column-search-${column.id}`}
                            >
                                Search {label}
                            </label>
                            <Input
                                id={`${id}-column-search-${column.id}`}
                                placeholder={`Search ${label}...`}
                                value={value}
                                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                                    onColumnSearchChange(column.id, event.target.value)
                                }
                                className="h-7 text-xs w-32"
                            />
                            {value !== '' && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onColumnSearchChange(column.id, '')}
                                    className="h-6 w-6 p-0 text-xs"
                                    aria-label={`Clear ${label} search`}
                                >
                                    ×
                                </Button>
                            )}
                        </div>
                    );
                })}
                {children}
                {hasSelection && onBulkAction && (
                    <DataTableBulkActions
                        rowSelection={rowSelection}
                        onBulkAction={onBulkAction}
                        actions={bulkActions}
                    />
                )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
                {table && (
                    <>
                        <DataTableSortMenu
                            table={table}
                            maxSorts={maxSorts}
                            onSortChange={onSortChange}
                        />
                        <DataTableViewOptions table={table} />
                    </>
                )}
            </div>
        </div>
    );
}

interface DataTableFilterChipProps {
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

function isFilterActive(value: unknown): boolean {
    return value !== '' && value !== null && value !== undefined;
}

function filterValueCount(value: unknown): number {
    if (Array.isArray(value)) {
        return value.length;
    }
    return isFilterActive(value) ? 1 : 0;
}

/**
 * Legacy per-column filter chip kept for backward compatibility. The default
 * toolbar now uses `DataTableFilterButton` instead; this chip remains exported
 * for consumers and tests that reference it directly.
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

    const handleFilterCheckboxChange = (value: string | number, checked: boolean) => {
        if (checked) {
            if (Array.isArray(filterValue)) {
                const alreadySelected = filterValue.some((member) => filterValueMatches(member, value));
                if (!alreadySelected) {
                    onFilterChange(columnId, [...filterValue, value]);
                }
            } else {
                onFilterChange(columnId, value);
            }
        } else if (Array.isArray(filterValue)) {
            onFilterChange(
                columnId,
                filterValue.filter((member) => !filterValueMatches(member, value))
            );
        } else {
            onFilterChange(columnId, undefined);
        }
        setMenuOpen(false);
    };

    const handleMultiSelectCheckboxChange = (value: string | number, checked: boolean) => {
        if (checked) {
            if (Array.isArray(filterValue)) {
                const alreadySelected = filterValue.some((member) => filterValueMatches(member, value));
                if (!alreadySelected) {
                    onFilterChange(columnId, [...filterValue, value]);
                }
            } else {
                onFilterChange(columnId, [value]);
            }
        } else if (Array.isArray(filterValue)) {
            const next = filterValue.filter((member) => !filterValueMatches(member, value));
            onFilterChange(columnId, next.length > 0 ? next : undefined);
        } else {
            onFilterChange(columnId, undefined);
        }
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

    const filterValueMatches = (current: unknown, optionValue: string | number): boolean => {
        const matches = (value: unknown): boolean => {
            if (value === optionValue) {
                return true;
            }
            if (typeof value === 'string' && typeof optionValue === 'number') {
                return value === String(optionValue);
            }
            if (typeof value === 'number' && typeof optionValue === 'string') {
                return String(value) === optionValue;
            }
            return false;
        };
        if (Array.isArray(current)) {
            return current.some((member) => matches(member));
        }
        return matches(current);
    };

    const filterValueMatchesBoolean = (value: unknown): 'true' | 'false' | undefined => {
        if (value === true || value === 'true' || value === '1') {
            return 'true';
        }
        if (value === false || value === 'false' || value === '0') {
            return 'false';
        }
        return undefined;
    };

    return (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 text-xs gap-1.5 text-foreground hover:bg-accent"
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
                        <div className="p-1 space-y-1.5">
                            <label
                                className="block text-[11px] font-medium text-muted-foreground"
                                htmlFor={`toolbar-column-search-${columnId}`}
                            >
                                Search {label}
                            </label>
                            <Input
                                id={`toolbar-column-search-${columnId}`}
                                placeholder={`Search ${label}...`}
                                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                                    handleColumnSearchChange(event.target.value)
                                }
                                value={searchValue}
                                className="h-7 text-xs"
                            />
                        </div>
                    )}

                    {canFilter && filterType === 'select' && filterOptions.length > 0 && (
                        <div className="space-y-0.5 p-1 max-h-[200px] overflow-y-auto">
                            {filterOptions.map((option) => (
                                <DropdownMenuCheckboxItem
                                    key={option.value}
                                    checked={filterValueMatches(filterValue, option.value)}
                                    onCheckedChange={(checked) => {
                                        handleFilterCheckboxChange(option.value, checked);
                                    }}
                                    className={`flex items-center gap-2 px-2 py-1 text-xs rounded cursor-pointer ${
                                        filterValueMatches(filterValue, option.value)
                                            ? 'bg-primary/10 text-primary font-medium'
                                            : 'hover:bg-accent'
                                    }`}
                                >
                                    <span className="truncate">{option.label}</span>
                                </DropdownMenuCheckboxItem>
                            ))}
                        </div>
                    )}

                    {canFilter && filterType === 'multi_select' && filterOptions.length > 0 && (
                        <div className="space-y-0.5 p-1 max-h-[200px] overflow-y-auto">
                            {filterOptions.map((option) => (
                                <DropdownMenuCheckboxItem
                                    key={option.value}
                                    checked={filterValueMatches(filterValue, option.value)}
                                    onSelect={(event) => event.preventDefault()}
                                    onCheckedChange={(checked) => {
                                        handleMultiSelectCheckboxChange(option.value, checked);
                                    }}
                                    className={`flex items-center gap-2 px-2 py-1 text-xs rounded cursor-pointer ${
                                        filterValueMatches(filterValue, option.value)
                                            ? 'bg-primary/10 text-primary font-medium'
                                            : 'hover:bg-accent'
                                    }`}
                                >
                                    <span className="truncate">{option.label}</span>
                                </DropdownMenuCheckboxItem>
                            ))}
                        </div>
                    )}

                    {canFilter && filterType === 'boolean' && (
                        <DropdownMenuRadioGroup
                            value={filterValueMatchesBoolean(filterValue)}
                            onValueChange={(value) => {
                                handleFilterBooleanChange(value === 'true');
                            }}
                            className="space-y-0.5 p-1"
                        >
                            <DropdownMenuRadioItem
                                value="true"
                                className={`flex items-center gap-2 px-2 py-1 text-xs rounded cursor-pointer ${
                                    filterValueMatchesBoolean(filterValue) === 'true'
                                        ? 'bg-primary/10 text-primary font-medium'
                                        : 'hover:bg-accent'
                                }`}
                            >
                                <span className="truncate">Yes</span>
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem
                                value="false"
                                className={`flex items-center gap-2 px-2 py-1 text-xs rounded cursor-pointer ${
                                    filterValueMatchesBoolean(filterValue) === 'false'
                                        ? 'bg-primary/10 text-primary font-medium'
                                        : 'hover:bg-accent'
                                }`}
                            >
                                <span className="truncate">No</span>
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    )}

                    {canFilter && filterType === 'text' && (
                        <div className="p-1 space-y-1.5">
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
                                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                                    handleFilterTextChange(event.target.value)
                                }
                                className="h-7 text-xs"
                            />
                        </div>
                    )}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={handleClearFilter}
                        className="text-xs text-destructive hover:bg-destructive/10 cursor-pointer font-medium px-2 py-1 rounded"
                    >
                        Clear filter
                    </DropdownMenuItem>
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    );
}

