'use client';

import React, { useCallback, useMemo, useState } from 'react';
import type { RowData, SortingState, Table } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { renderIcon } from './data-table-icons';
import {
    dataTableButtonClass,
    dataTableDropdownContentClass,
    dataTableDropdownItemClass,
    dataTableDropdownLabelClass,
    dataTableDropdownSeparatorClass,
    dataTableToolbarButtonClass,
} from './data-table-styles';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTableSortMenuProps<TData extends RowData = Record<string, unknown>> {
    /** The TanStack table instance. */
    table: Table<DataTableFeatures, TData>;
    /** Maximum number of concurrent sorts allowed (from server config). */
    maxSorts: number;
    /** Fired when the effective sort list changes (column + direction). */
    onSortChange: (_sorts: Array<{ column: string; direction: 'asc' | 'desc' }>) => void;
}

interface SortEntry {
    column: string;
    label: string;
    direction: 'asc' | 'desc';
    index: number;
}

function sortDirectionIcon(direction: 'asc' | 'desc'): React.ReactNode {
    return (
        <span className="inline-flex text-muted-foreground" aria-hidden="true">
            {renderIcon(direction === 'asc' ? 'ArrowUp' : 'ArrowDown')}
        </span>
    );
}

/**
 * Multi-sort entry point. Lists active sorts (column + direction) with
 * remove/reorder controls, plus the ability to add further sorts up to
 * `maxSorts`. The trigger button shows the active-sort count as a badge.
 */
export function DataTableSortMenu<TData extends RowData = Record<string, unknown>>({
    table,
    maxSorts,
    onSortChange,
}: DataTableSortMenuProps<TData>) {
    const [menuOpen, setMenuOpen] = useState<boolean>(false);

    const activeSorts = useMemo<SortEntry[]>(() => {
        return table
            .getAllLeafColumns()
            .filter((column) => column.getIsSorted?.() !== false)
            .sort((a, b) => {
                const aIndex = a.getSortIndex?.() ?? Number.MAX_SAFE_INTEGER;
                const bIndex = b.getSortIndex?.() ?? Number.MAX_SAFE_INTEGER;
                return aIndex - bIndex;
            })
            .map((column, index) => {
                const isDesc = column.getIsSorted?.() === 'desc';
                const header = column.columnDef.header;
                return {
                    column: column.id,
                    label: typeof header === 'string' ? (header as string) : column.id,
                    direction: isDesc ? 'desc' : 'asc',
                    index,
                };
            });
    }, [table]);

    const sortableColumns = useMemo<Array<{ id: string; label: string }>>(() => {
        return table
            .getAllLeafColumns()
            .filter((column) => column.getCanSort?.() ?? false)
            .map((column) => ({
                id: column.id,
                label:
                    typeof column.columnDef.header === 'string'
                        ? (column.columnDef.header as string)
                        : column.id,
            }));
    }, [table]);

    const activeColumnIds = new Set(activeSorts.map((s) => s.column));
    const availableColumns = sortableColumns.filter((c) => !activeColumnIds.has(c.id));
    const isAtLimit = activeSorts.length >= maxSorts;

    const handleApplySorts = useCallback(
        (next: SortingState) => {
            table.setSorting?.(next);
            onSortChange(
                next.map((s) => ({ column: s.id, direction: s.desc ? 'desc' : 'asc' }))
            );
            setMenuOpen(false);
        },
        [table, onSortChange]
    );

    const handleRemoveSort = useCallback(
        (columnId: string) => {
            const next: SortingState = table
                .getAllLeafColumns()
                .filter((c) => c.getIsSorted?.() !== false && c.id !== columnId)
                .sort((a, b) => {
                    const aIndex = a.getSortIndex?.() ?? Number.MAX_SAFE_INTEGER;
                    const bIndex = b.getSortIndex?.() ?? Number.MAX_SAFE_INTEGER;
                    return aIndex - bIndex;
                })
                .map((c) => ({ id: c.id, desc: c.getIsSorted?.() === 'desc' }));
            table.setSorting?.(next);
            onSortChange(
                next.map((s) => ({ column: s.id, direction: s.desc ? 'desc' : 'asc' }))
            );
            setMenuOpen(false);
        },
        [table, onSortChange]
    );

    const handleAddSort = useCallback(
        (columnId: string) => {
            if (activeSorts.length >= maxSorts) {
                return;
            }
            const next: SortingState = [
                ...table
                    .getAllLeafColumns()
                    .filter((c) => c.getIsSorted?.() !== false)
                    .sort((a, b) => {
                        const aIndex = a.getSortIndex?.() ?? Number.MAX_SAFE_INTEGER;
                        const bIndex = b.getSortIndex?.() ?? Number.MAX_SAFE_INTEGER;
                        return aIndex - bIndex;
                    })
                    .map((c) => ({ id: c.id, desc: c.getIsSorted?.() === 'desc' })),
                { id: columnId, desc: false },
            ];
            table.setSorting?.(next);
            onSortChange(
                next.map((s) => ({ column: s.id, direction: s.desc ? 'desc' : 'asc' }))
            );
            setMenuOpen(false);
        },
        [table, onSortChange, activeSorts, maxSorts]
    );

    const handleMoveSort = useCallback(
        (fromIndex: number, toIndex: number) => {
            const activeIds = activeSorts.map((s) => s.column);
            const next: SortingState = activeIds.map((id) => {
                let desc = false;
                const entry = activeSorts.find((s) => s.column === id);
                if (entry) desc = entry.direction === 'desc';
                return { id, desc };
            });
            const [moved] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);
            handleApplySorts(next);
        },
        [activeSorts, handleApplySorts]
    );

    return (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className={dataTableToolbarButtonClass}
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                    aria-label={`Sort (${activeSorts.length} active)`}
                >
                    <span className="shrink-0 text-muted-foreground" aria-hidden="true">
                        {renderIcon('ArrowDownUp')}
                    </span>
                    <span>Sort</span>
                    {activeSorts.length > 0 && (
                        <span
                            className="ml-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium leading-none text-foreground"
                            aria-label={`${activeSorts.length} active sorts`}
                        >
                            {activeSorts.length}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            {menuOpen && (
                <DropdownMenuContent className={`${dataTableDropdownContentClass} w-64`} sideOffset={6} align="end">
                    <DropdownMenuLabel className={dataTableDropdownLabelClass}>
                        Sorting
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className={dataTableDropdownSeparatorClass} />

                    {activeSorts.length === 0 ? (
                        <div className="px-1 py-1 text-xs text-muted-foreground text-center">
                            No active sorts
                        </div>
                    ) : (
                        <div className="max-h-[300px] space-y-0.5 overflow-y-auto p-1">
                            {activeSorts.map((entry, position) => {
                                const canMoveUp = position > 0;
                                const canMoveDown = position < activeSorts.length - 1;
                                return (
                                    <div
                                        key={entry.column}
                                        className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
                                    >
                                        <span className="shrink-0 w-4 text-[10px] text-muted-foreground font-medium">
                                            {position + 1}
                                        </span>
                                        <span className="shrink-0 truncate">{entry.label}</span>
                                        <span className="shrink-0 text-xs">{sortDirectionIcon(entry.direction)}</span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className={dataTableButtonClass('ghost', 'icon', 'h-7 w-7 text-muted-foreground')}
                                            onClick={() => handleRemoveSort(entry.column)}
                                            aria-label={`Remove ${entry.label} sort`}
                                        >
                                            ×
                                        </Button>
                                        {canMoveUp && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className={dataTableButtonClass('ghost', 'icon', 'h-7 w-7 text-muted-foreground')}
                                                onClick={() => handleMoveSort(position, position - 1)}
                                                aria-label="Move sort up"
                                            >
                                                {renderIcon('ChevronUp')}
                                            </Button>
                                        )}
                                        {canMoveDown && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className={dataTableButtonClass('ghost', 'icon', 'h-7 w-7 text-muted-foreground')}
                                                onClick={() => handleMoveSort(position, position + 1)}
                                                aria-label="Move sort down"
                                            >
                                                {renderIcon('ChevronDown')}
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <DropdownMenuSeparator className={dataTableDropdownSeparatorClass} />

                    {availableColumns.length > 0 && !isAtLimit && (
                        <div className="max-h-[200px] space-y-0.5 overflow-y-auto p-1">
                            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                                Add sort
                            </DropdownMenuLabel>
                            {availableColumns.map((col) => (
                                <DropdownMenuItem
                                    key={col.id}
                                    onClick={() => handleAddSort(col.id)}
                                    className={dataTableDropdownItemClass}
                                >
                                    {col.label}
                                </DropdownMenuItem>
                            ))}
                        </div>
                    )}

                    {isAtLimit && (
                        <div className="px-1 py-1 text-xs text-muted-foreground text-center">
                            Maximum of {maxSorts} sort(s) reached
                        </div>
                    )}
                </DropdownMenuContent>
            )}
        </DropdownMenu>
    );
}
