'use client';

import { useState, Fragment } from 'react';
import type { DataTableColumnMeta } from './table-features';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface FilterableColumn {
    id: string;
    label: string;
    filterable: boolean;
    filterType: DataTableColumnMeta['filter_type'];
    filterOptions: Array<{ value: string | number; label: string }>;
}

interface DataTableFilterMenuProps {
    table: {
        getAllLeafColumns: () => Array<{
            id: string;
            columnDef: { header?: unknown; meta?: DataTableColumnMeta };
        }>;
    };
    /** Active filters keyed by column id. */
    filters: Record<string, unknown>;
    /** Fired when a filter value is set or cleared. */
    onFilterChange: (column: string, value: unknown) => void;
    /** Fired when a filter is cleared. */
    onClearFilter: (column: string, clearSearch: boolean) => void;
}

function isFilterActive(value: unknown): boolean {
    return value !== '' && value !== null && value !== undefined;
}

function filterableColumns(table: DataTableFilterMenuProps['table']): FilterableColumn[] {
    return table
        .getAllLeafColumns()
        .map((column) => {
            const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
            const header = column.columnDef.header;
            const label = typeof header === 'string' ? header : column.id;
            return {
                id: column.id,
                label,
                filterable: meta?.filterable === true,
                filterType: meta?.filter_type,
                filterOptions: meta?.filter_options ?? [],
            };
        })
        .filter((column) => column.filterable && column.filterType != null);
}

export function DataTableFilterMenu({
    table,
    filters,
    onFilterChange,
    onClearFilter,
}: DataTableFilterMenuProps) {
    const columns = filterableColumns(table);
    const [addingColumn, setAddingColumn] = useState<string | null>(null);
    const [draftValue, setDraftValue] = useState('');

    const activeColumns = columns.filter((column) => isFilterActive(filters[column.id]));
    const addableColumns = columns.filter((column) => !isFilterActive(filters[column.id]));

    const handleAddFilter = (column: string, value: unknown) => {
        onFilterChange(column, value);
        setAddingColumn(null);
        setDraftValue('');
    };

    const handleClearFilter = (column: string, clearSearch: boolean) => {
        onClearFilter(column, clearSearch);
    };

    const renderValueInput = (column: FilterableColumn) => {
        const value = filters[column.id];
        const common = { className: 'w-full text-xs h-7' };

        if (column.filterType === 'boolean') {
            const current = value === true || value === 'true' || value === '1' ? 'true' : value === false || value === 'false' || value === '0' ? 'false' : undefined;
            return (
                <DropdownMenuRadioGroup
                    value={current ?? ''}
                    onValueChange={(next) => setDraftValue(next)}
                    className="space-y-0.5 p-1"
                >
                    <DropdownMenuRadioItem
                        value="true"
                        className={`flex items-center gap-2 px-2 py-1 text-xs rounded cursor-pointer ${current === 'true' ? 'bg-primary/10 text-primary' : 'hover:bg-accent'}`}
                    >
                        Yes
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem
                        value="false"
                        className={`flex items-center gap-2 px-2 py-1 text-xs rounded cursor-pointer ${current === 'false' ? 'bg-primary/10 text-primary' : 'hover:bg-accent'}`}
                    >
                        No
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
            );
        }

        if (column.filterType === 'select' && column.filterOptions.length > 0) {
            return (
                <div className="space-y-0.5 p-1">
                    {column.filterOptions.map((option) => (
                        <DropdownMenuCheckboxItem
                            key={String(option.value)}
                            checked={Array.isArray(value) ? value.some((v) => String(v) === String(option.value)) : String(value) === String(option.value)}
                            onCheckedChange={(checked) => {
                                if (checked) {
                                    handleAddFilter(column.id, option.value);
                                } else {
                                    handleAddFilter(column.id, undefined);
                                }
                            }}
                            className="text-xs"
                        >
                            {option.label}
                        </DropdownMenuCheckboxItem>
                    ))}
                </div>
            );
        }

        if (column.filterType === 'multi_select' && column.filterOptions.length > 0) {
            return (
                <div className="space-y-0.5 p-1 max-h-[240px] overflow-y-auto">
                    {column.filterOptions.map((option) => (
                        <DropdownMenuCheckboxItem
                            key={String(option.value)}
                            checked={Array.isArray(value) ? value.some((v) => String(v) === String(option.value)) : false}
                            onCheckedChange={(checked) => {
                                const current = Array.isArray(value) ? [...value] : [];
                                if (checked) {
                                    if (!current.some((v) => String(v) === String(option.value))) {
                                        current.push(option.value);
                                    }
                                } else {
                                    current.splice(
                                        current.findIndex((v) => String(v) === String(option.value)),
                                        1
                                    );
                                }
                                handleAddFilter(column.id, current.length > 0 ? current : undefined);
                            }}
                            className="text-xs"
                            onSelect={(event) => event.preventDefault()}
                        >
                            {option.label}
                        </DropdownMenuCheckboxItem>
                    ))}
                </div>
            );
        }

        // text (default)
        return (
            <Input
                placeholder={`Filter ${column.label}...`}
                value={addingColumn === column.id ? draftValue : String(value ?? '')}
                onChange={(e) => setDraftValue(e.target.value)}
                {...common}
            />
        );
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
                        <path d="M9 11l3 3 3-3" />
                        <path d="M18 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2" />
                        <path d="M9 15l-3-3m0 0l3-3m3 3l3-3" aria-hidden="true" />
                    </svg>
                    <span>Filters</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-72 p-1.5" sideOffset={6} align="end">
                <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                    Filters
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {activeColumns.length > 0 ? (
                    <>
                        <div className="px-1 py-0.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                            Active filters
                        </div>
                        <div className="max-h-[200px] overflow-y-auto space-y-0.5">
                            {activeColumns.map((column) => (
                                <div key={column.id} className="flex items-center gap-2 px-2 py-1 text-xs">
                                    <span className="flex-1 truncate">{column.label}</span>
                                    <span className="text-[10px] text-muted-foreground truncate">
                                        {String(filters[column.id])}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleClearFilter(column.id, false)}
                                        className="h-6 w-6 p-0 text-muted-foreground hover:bg-accent"
                                        aria-label={`Remove ${column.label} filter`}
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
                            ))}
                        </div>
                        <DropdownMenuSeparator />
                    </>
                ) : (
                    <>
                        <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-muted-foreground">
                            No filters applied
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                    </>
                )}

                {addableColumns.length > 0 && (
                    <>
                        <div className="px-1 py-0.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                            Add filter
                        </div>
                        <div className="max-h-[260px] overflow-y-auto space-y-0.5">
                            {addableColumns.map((column) => {
                                const isAdding = addingColumn === column.id;
                                return (
                                    <Fragment key={column.id}>
                                        <DropdownMenuItem
                                            key={column.id}
                                            role="menuitem"
                                            onClick={() => {
                                                setAddingColumn(column.id);
                                                setDraftValue(String(filters[column.id] ?? ''));
                                            }}
                                            className={`flex items-center gap-2 px-2 py-1 text-xs ${isAdding ? 'bg-accent' : ''}`}
                                        >
                                            <span className="flex-1 truncate">{column.label}</span>
                                            <span className="text-[10px] text-muted-foreground">Add filter</span>
                                        </DropdownMenuItem>
                                        {isAdding && (
                                            <div className="px-2 py-1 text-xs border-b border-muted/50 last:border-0">
                                                {renderValueInput(column)}
                                                <div className="flex justify-end gap-1 pt-1">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setAddingColumn(null)}
                                                        className="h-6 px-2 text-[10px]"
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        onClick={() => {
                                                            const value =
                                                                column.filterType === 'boolean'
                                                                    ? draftValue === 'true'
                                                                    : draftValue;
                                                            if (
                                                                draftValue !== '' ||
                                                                column.filterType === 'boolean'
                                                            ) {
                                                                handleAddFilter(column.id, value);
                                                            }
                                                        }}
                                                        className="h-6 px-2 text-[10px]"
                                                        disabled={
                                                            column.filterType === 'text' && draftValue === ''
                                                        }
                                                    >
                                                        Add
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </div>
                        <DropdownMenuSeparator />
                    </>
                )}

                {activeColumns.length > 0 && (
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                            columns.forEach((column) => handleClearFilter(column.id, false));
                        }}
                        className="w-full h-7 text-xs text-destructive"
                    >
                        Clear all filters
                    </Button>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
