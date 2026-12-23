'use client';

import type { RowSelectionState } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface DataTableBulkActionsProps {
    /** Currently selected row ids. */
    rowSelection: RowSelectionState;
    /** Fired when a bulk action is triggered with the selected row ids. */
    onBulkAction: (_action: string, _rowIds: string[]) => void;
    /** Available bulk actions. Defaults to a single "Delete selected" action. */
    actions?: Array<{ name: string; label: string }>;
}

/**
 * Bulk actions toolbar slot. Only renders when at least one row is selected,
 * so it naturally disappears in the empty-selection state.
 */
export function DataTableBulkActions({
    rowSelection,
    onBulkAction,
    actions = [{ name: 'delete', label: 'Delete selected' }],
}: DataTableBulkActionsProps) {
    const selectedIds = Object.entries(rowSelection).filter(([, selected]) => selected).map(([id]) => id);

    if (selectedIds.length === 0) {
        return null;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="destructive"
                    size="sm"
                    className="h-8 gap-2 text-xs text-foreground hover:bg-destructive/10"
                >
                    <span className="font-medium">{selectedIds.length} selected</span>
                    <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        aria-hidden="true"
                    >
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-48 p-2" sideOffset={6} align="end">
                {actions.map((action) => (
                    <DropdownMenuItem
                        key={action.name}
                        onClick={() => onBulkAction(action.name, selectedIds)}
                        className="text-xs cursor-pointer hover:bg-accent rounded-sm px-2 py-1"
                    >
                        {action.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
