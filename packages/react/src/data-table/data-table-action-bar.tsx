'use client';

import type { ReactNode } from 'react';
import type { RowData } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface DataTableBulkAction<TData extends RowData = Record<string, unknown>> {
    /** Action label shown in the bulk action bar or menu. */
    label: string;
    /** Callback fired with the currently selected rows. */
    onAction: (selectedRows: TData[]) => void;
    /** Button variant. */
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
    /** Button size. */
    size?: 'default' | 'sm' | 'lg' | 'icon';
    /** Whether the action is disabled. */
    disabled?: boolean;
    /** Optional icon element rendered beside the label. */
    icon?: ReactNode;
}

interface DataTableActionBarProps<TData extends RowData> {
    /** The currently selected rows. */
    selectedRows: TData[];
    /** Clears the current selection. */
    onClearSelection: () => void;
    /** Bulk actions available for the selected rows. */
    bulkActions: DataTableBulkAction<TData>[];
    /** Label shown for the selection count. */
    selectedLabel?: string;
}

export function DataTableActionBar<TData extends RowData>({
    selectedRows,
    onClearSelection,
    bulkActions,
    selectedLabel = 'rows selected',
}: DataTableActionBarProps<TData>) {
    const primary = bulkActions[0];
    const more = bulkActions.slice(1);

    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-muted/50 border border-muted rounded-md p-3">
            <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-foreground">{selectedRows.length}</span>{' '}
                <span className="text-muted-foreground">{selectedLabel}</span>
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearSelection}
                    className="h-7 text-xs text-muted-foreground hover:text-foreground"
                    aria-label="Clear selection"
                >
                    Select none
                </Button>
            </div>
            <div className="flex items-center gap-2">
                {primary && (
                    <Button
                        variant={primary.variant ?? 'default'}
                        size={primary.size ?? 'sm'}
                        onClick={() => primary.onAction(selectedRows)}
                        disabled={primary.disabled}
                        className="text-xs"
                    >
                        {primary.icon && <span className="mr-1.5" aria-hidden="true">{primary.icon}</span>}
                        {primary.label}
                    </Button>
                )}
                {more.length > 0 && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="text-xs">
                                More
                                <svg
                                    className="ml-1 h-3 w-3"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M19 9l-7 7-7-7" />
                                </svg>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-48 p-1">
                            {more.map((action, index) => (
                                <DropdownMenuItem
                                    key={index}
                                    onClick={() => {
                                        if (action.disabled) {
                                            return;
                                        }
                                        action.onAction(selectedRows);
                                    }}
                                    className={`text-xs ${
                                        action.disabled ? 'text-muted-foreground' : ''
                                    }`}
                                >
                                    {action.label}
                                </DropdownMenuItem>
                            ))}
                            {more.length > 0 && <DropdownMenuSeparator />}
                            <DropdownMenuItem
                                onClick={onClearSelection}
                                className="text-xs text-destructive"
                            >
                                Clear selection
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </div>
    );
}
