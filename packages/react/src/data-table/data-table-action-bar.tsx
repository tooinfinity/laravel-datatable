'use client';

import type { ReactNode } from 'react';
import { Button } from './ui/button';

export interface DataTableActionBarProps {
    selectedCount: number;
    onClearSelection: () => void;
    children?: ReactNode;
}

export function DataTableActionBar({ selectedCount, onClearSelection, children }: DataTableActionBarProps) {
    if (selectedCount === 0) return null;

    return (
        <div
            className="fixed inset-x-3 bottom-4 z-50 mx-auto flex max-w-max flex-wrap items-center justify-center gap-3 rounded-lg border bg-background px-4 py-3 text-foreground shadow-lg sm:inset-x-auto"
            role="region"
            aria-label="Selected row actions"
        >
            <span className="text-sm font-medium" aria-live="polite">
                {selectedCount} row{selectedCount === 1 ? '' : 's'} selected on this page
            </span>
            {children}
            <Button type="button" variant="ghost" size="sm" onClick={onClearSelection}>
                Clear selection
            </Button>
        </div>
    );
}
