'use client';

import { useState } from 'react';
import type { DataTableColumnMeta, DataTableFeatures } from './table-features';
import type { Column, RowData } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { renderIcon } from './data-table-icons';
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

interface DataTableFilterButtonProps<TData extends RowData = Record<string, unknown>> {
    /** The TanStack column whose filter this button manages. */
    column: Column<DataTableFeatures, TData, unknown>;
    /** Current filter value for this column. */
    filterValue: unknown;
    /** Current column search value for this column, when the column is searchable. */
    searchValue?: string;
    /** Whether the column is searchable (controls whether a column search input is shown). */
    canSearch?: boolean;
    /** Fired when the column search value changes. */
    onColumnSearchChange?: (_column: string, _value: string) => void;
    /** Fired when the user picks a filter value. */
    onFilterChange: (_column: string, _value: unknown) => void;
    /** Fired when the user clears the filter. */
    onClearFilter: (_column: string, _clearSearch?: boolean) => void;
}

/**
 * Safely converts an unknown date-range bound to a string, treating anything
 * that isn't already a string or number (including `null`/`undefined`) as
 * missing. Avoids relying on `Object`'s default stringification for
 * non-primitive values.
 */
function toBoundString(value: unknown): string {
    if (typeof value === 'string') {
        return value;
    }

    if (typeof value === 'number') {
        return String(value);
    }

    return '';
}

/** Renders a `+ {Label}` add-filter button per filterable column. */
export function DataTableFilterButton<TData extends RowData = Record<string, unknown>>({
    column,
    filterValue,
    searchValue = '',
    canSearch = false,
    onColumnSearchChange = () => {},
    onFilterChange,
    onClearFilter,
}: DataTableFilterButtonProps<TData>) {
    const meta = column.columnDef.meta as DataTableColumnMeta | undefined;
    const label = typeof column.columnDef.header === 'string' ? (column.columnDef.header as string) : column.id;
    const filterOptions = meta?.filter_options ?? [];
    // Columns declared with `->filterable()` and no type/options fall back to a
    // text input. When options are declared (even with a null filter_type), infer
    // a select filter so the options are actually usable.
    const filterType = meta?.filter_type ?? (filterOptions.length > 0 ? 'select' : 'text');
    let rangeValue: { from: string; to: string } = { from: '', to: '' };
    if (filterType === 'date-range' && filterValue !== null && filterValue !== undefined) {
        if (typeof filterValue === 'object' && !Array.isArray(filterValue)) {
            // Normalize a missing bound to '' (like the JSON branch below) so
            // clearing the last populated bound is recognized as fully empty.
            const range = filterValue as { from?: unknown; to?: unknown };
            rangeValue = {
                from: toBoundString(range.from),
                to: toBoundString(range.to),
            };
        } else if (typeof filterValue === 'string' && filterValue !== '') {
            // The backend may echo a JSON-encoded range string. Decode it so
            // both bounds survive a backend response and subsequent edits.
            try {
                const decoded = JSON.parse(filterValue);
                if (decoded && typeof decoded === 'object' && !Array.isArray(decoded)) {
                    rangeValue = {
                        from: toBoundString(decoded.from),
                        to: toBoundString(decoded.to),
                    };
                }
            } catch {
                // Invalid JSON: keep empty defaults.
            }
        }
    }

    const [menuOpen, setMenuOpen] = useState<boolean>(false);

    const isActive = filterValue !== '' && filterValue !== null && filterValue !== undefined;

    /**
     * The label shown on the trigger button once a filter is active: the
     * selected value(s), falling back to the column label when nothing can be
     * displayed. Distinct-value counts are not available here (they come from
     * the server), so the button shows the chosen value itself.
     */
    const activeLabel = (): string => {
        const options = meta?.filter_options ?? [];
        const labelByValue = new Map(options.map((option) => [String(option.value), option.label]));
        const format = (value: unknown): string => labelByValue.get(String(value)) ?? String(value);

        if (Array.isArray(filterValue)) {
            return filterValue.map(format).join(', ');
        }

        if (filterType === 'date-range') {
            // Use the normalized bounds so object and JSON-string date ranges
            // render the same decoded `from \u2013 to` label.
            const parts = [rangeValue.from, rangeValue.to].filter(Boolean);
            return parts.length > 0 ? parts.join(' \u2013 ') : label;
        }

        if (filterValue === true) {
            return 'Yes';
        }

        if (filterValue === false) {
            return 'No';
        }

        return format(filterValue ?? label);
    };

    const handleSelectChange = (value: string | number) => {
        onFilterChange(column.id, value);
        setMenuOpen(false);
    };

    const toggleMultiSelect = (value: string | number, checked: boolean): unknown => {
        const current = Array.isArray(filterValue) ? [...filterValue] : [];
        if (checked) {
            if (!current.some((member) => String(member) === String(value))) {
                current.push(value);
            }
            return current;
        }
        const next = current.filter((member) => String(member) !== String(value));
        return next.length > 0 ? next : undefined;
    };

    const handleFilterBooleanChange = (value: boolean) => {
        onFilterChange(column.id, value);
        setMenuOpen(false);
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

    const handleTextChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onFilterChange(column.id, event.target.value);
    };

    // Emit `undefined` when both range bounds are cleared so the filter is
    // removed instead of retaining an empty `{ from: '', to: '' }` object.
    const handleFromChange = (value: string) => {
        const next = { ...rangeValue, from: value };
        onFilterChange(column.id, next.from === '' && next.to === '' ? undefined : next);
    };

    const handleToChange = (value: string) => {
        const next = { ...rangeValue, to: value };
        onFilterChange(column.id, next.from === '' && next.to === '' ? undefined : next);
    };

    const handleClear = () => {
        // Clear the column search too when the column is searchable and has a
        // value, so an invisible search constraint is not left behind.
        onClearFilter(column.id, canSearch && searchValue !== '');
        setMenuOpen(false);
    };

    const handleColumnSearchChange = (value: string) => {
        onColumnSearchChange(column.id, value);
    };

    const optionSelected = (option: { value: string | number; label: string; icon?: string }): boolean => {
        if (Array.isArray(filterValue)) {
            return filterValue.some((member) => String(member) === String(option.value));
        }
        return String(filterValue) === String(option.value);
    };

    return (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1.5 h-8 px-2.5 text-xs text-foreground hover:bg-accent"
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                    aria-label={`Add ${label} filter`}
                >
                    {!isActive && (
                        <>
                            {filterType === 'date-range' ? (
                                <span className="shrink-0 text-muted-foreground" aria-hidden="true">
                                    {renderIcon('calendar')}
                                </span>
                            ) : (
                                <span className="shrink-0">+</span>
                            )}
                        </>
                    )}
                    {isActive ? activeLabel() : label}
                </Button>
            </DropdownMenuTrigger>
            {menuOpen && (
                <DropdownMenuContent className="w-60 p-2" sideOffset={6} align="end">
                    <DropdownMenuLabel className="px-1 text-xs font-semibold text-muted-foreground">
                        Add {label} filter
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    {filterType === 'select' && filterOptions.length > 0 && (
                        <div className="space-y-0.5 p-1 max-h-[200px] overflow-y-auto">
                            {filterOptions.map((option) => (
                                <DropdownMenuCheckboxItem
                                    key={String(option.value)}
                                    checked={optionSelected(option)}
                                    onCheckedChange={(checked) => {
                                        if (checked) {
                                            handleSelectChange(option.value);
                                        } else {
                                            // When the restored value is an array, remove only the
                                            // clicked member instead of clearing every constraint.
                                            const current = Array.isArray(filterValue) ? [...filterValue] : [];
                                            const next = current.filter(
                                                (member) => String(member) !== String(option.value)
                                            );
                                            onFilterChange(column.id, next.length > 0 ? next : undefined);
                                        }
                                    }}
                                    className={`flex items-center justify-between gap-2 px-2 py-1 text-xs rounded cursor-pointer ${
                                        optionSelected(option)
                                            ? 'bg-primary/10 text-primary font-medium'
                                            : 'hover:bg-accent'
                                    }`}
                                >
                                    <span className="flex items-center gap-2 min-w-0">
                                        {option.icon && (
                                            <span className="shrink-0 text-xs text-muted-foreground" aria-hidden="true">
                                                {renderIcon(option.icon)}
                                            </span>
                                        )}
                                        <span className="truncate">{option.label}</span>
                                    </span>
                                    {option.count !== undefined && (
                                        <span className="shrink-0 text-xs text-muted-foreground">{option.count}</span>
                                    )}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </div>
                    )}

                    {filterType === 'multi_select' && filterOptions.length > 0 && (
                        <div className="space-y-0.5 p-1 max-h-[200px] overflow-y-auto">
                            {filterOptions.map((option) => (
                                <DropdownMenuCheckboxItem
                                    key={String(option.value)}
                                    checked={optionSelected(option)}
                                    onCheckedChange={(checked) => {
                                        const next = toggleMultiSelect(option.value, checked);
                                        onFilterChange(column.id, next);
                                    }}
                                    className={`flex items-center justify-between gap-2 px-2 py-1 text-xs rounded cursor-pointer ${
                                        optionSelected(option)
                                            ? 'bg-primary/10 text-primary font-medium'
                                            : 'hover:bg-accent'
                                    }`}
                                    onSelect={(event) => event.preventDefault()}
                                >
                                    <span className="flex items-center gap-2 min-w-0">
                                        {option.icon && (
                                            <span className="shrink-0 text-xs text-muted-foreground" aria-hidden="true">
                                                {renderIcon(option.icon)}
                                            </span>
                                        )}
                                        <span className="truncate">{option.label}</span>
                                    </span>
                                    {option.count !== undefined && (
                                        <span className="shrink-0 text-xs text-muted-foreground">{option.count}</span>
                                    )}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </div>
                    )}

                    {filterType === 'boolean' && (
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

                    {filterType === 'text' && (
                        <div className="p-1 space-y-1.5">
                            <label
                                className="block text-[11px] font-medium text-muted-foreground"
                                htmlFor={`toolbar-filter-value-${column.id}`}
                            >
                                Filter value
                            </label>
                            <Input
                                id={`toolbar-filter-value-${column.id}`}
                                aria-label={`Filter ${label} value`}
                                placeholder={`Filter ${label}...`}
                                value={typeof filterValue === 'string' ? filterValue : ''}
                                onChange={handleTextChange}
                                className="h-7 text-xs"
                            />
                        </div>
                    )}

                    {String(filterType) === 'date-range' && (
                        <div className="p-1 space-y-1.5">
                            <div className="flex gap-1">
                                <div className="flex-1">
                                    <label
                                        htmlFor={`toolbar-filter-from-${column.id}`}
                                        className="block text-[11px] font-medium text-muted-foreground"
                                    >
                                        From
                                    </label>
                                    <Input
                                        id={`toolbar-filter-from-${column.id}`}
                                        type="date"
                                        aria-label={`From date for ${label} filter`}
                                        value={rangeValue.from}
                                        onChange={(event) => {
                                            handleFromChange(event.target.value);
                                        }}
                                        className="h-7 text-xs flex-1"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label
                                        htmlFor={`toolbar-filter-to-${column.id}`}
                                        className="block text-[11px] font-medium text-muted-foreground"
                                    >
                                        To
                                    </label>
                                    <Input
                                        id={`toolbar-filter-to-${column.id}`}
                                        type="date"
                                        aria-label={`To date for ${label} filter`}
                                        value={rangeValue.to}
                                        onChange={(event) => {
                                            handleToChange(event.target.value);
                                        }}
                                        className="h-7 text-xs flex-1"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {canSearch && (
                        <div className="p-1 space-y-1.5">
                            <label
                                className="block text-[11px] font-medium text-muted-foreground"
                                htmlFor={`toolbar-column-search-${column.id}`}
                            >
                                Search {label}
                            </label>
                            <Input
                                id={`toolbar-column-search-${column.id}`}
                                placeholder={`Search ${label}...`}
                                value={searchValue}
                                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                                    handleColumnSearchChange(event.target.value)
                                }
                                className="h-7 text-xs"
                            />
                        </div>
                    )}

                    <DropdownMenuSeparator />
                    {isActive && (
                        <DropdownMenuItem
                            onClick={handleClear}
                            className="text-xs text-destructive hover:bg-destructive/10 cursor-pointer font-medium px-2 py-1 rounded"
                        >
                            Clear filter
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    );
}
