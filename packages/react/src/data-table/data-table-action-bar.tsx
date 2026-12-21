'use client';

import { type ReactNode, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

const subscribeToNothing = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export interface DataTableActionBarProps {
    /** Number of rows currently selected across pages. */
    selectedCount: number;
    /** Clears the current row selection. */
    onClearSelection?: () => void;
    /** Accessible name for the clear selection button. */
    clearSelectionLabel?: string;
    children?: ReactNode;
    className?: string;
}

export function DataTableActionBar({
    selectedCount,
    onClearSelection,
    clearSelectionLabel = 'Clear selection',
    children,
    className,
}: DataTableActionBarProps) {
    const mounted = useSyncExternalStore(
        subscribeToNothing,
        getClientSnapshot,
        getServerSnapshot,
    );

    if (!mounted || selectedCount <= 0) {
        return null;
    }

    return createPortal(
        <div
            role="region"
            aria-label="Bulk actions"
            data-slot="data-table-action-bar"
            className={cn(
                'fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-lg animate-in fade-in-0 slide-in-from-bottom-2',
                className,
            )}
        >
            <span className="px-1 text-xs font-medium whitespace-nowrap" aria-live="polite">
                {selectedCount} selected
            </span>
            {(children || onClearSelection) && (
                <span className="h-5 w-px shrink-0 bg-border" aria-hidden="true" />
            )}
            {children && <div className="flex items-center gap-1">{children}</div>}
            {onClearSelection && (
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                    aria-label={clearSelectionLabel}
                    onClick={onClearSelection}
                >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear
                </Button>
            )}
        </div>,
        document.body,
    );
}
