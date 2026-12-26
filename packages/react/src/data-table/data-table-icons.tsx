'use client';

import type { ReactNode } from 'react';

/**
 * Single source of truth for the semantic icons used by the DataTable UI.
 *
 * Status and priority icons are drawn monochrome (they inherit `currentColor`,
 * so consumers set the colour through a semantic token such as
 * `text-muted-foreground`). The shape carries the meaning — no traffic-light
 * colours are used. Keep one icon per state so a new status or priority value
 * cannot be added without a conscious icon decision.
 *
 * Unknown icon names render nothing (never the icon name as visible text).
 */

export type StatusIconName = 'CircleDashed' | 'Timer' | 'CircleCheck' | 'CircleX';
export type PriorityIconName = 'ArrowDown' | 'ArrowRight' | 'ArrowUp';
export type IconName = StatusIconName | PriorityIconName | 'Calendar';

const ICONS: Record<string, ReactNode> = {
    CircleDashed: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 4" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
        </svg>
    ),
    // Closest available half-filled-circle representation for "In Progress".
    Timer: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
        </svg>
    ),
    CircleCheck: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    CircleX: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="m15 15-6-6" />
            <path d="m9 15 6-6" />
        </svg>
    ),
    ArrowDown: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
        </svg>
    ),
    ArrowRight: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <polyline points="19 8 14 12 19 16" />
        </svg>
    ),
    ArrowUp: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="18 15 12 9 6 15" />
        </svg>
    ),
    Calendar: (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
    ),

    // Legacy icon names previously rendered from `filter_options[].icon`. Kept
    // so existing filter option metadata keeps rendering icons instead of
    // falling back to nothing.
    'circle-slash': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="m4.93 4.93 14.14 14.14" />
        </svg>
    ),
    'circle-check': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),
    'arrow-down': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9" />
        </svg>
    ),
    'arrow-up': (
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="18 15 12 9 6 15" />
        </svg>
    ),
};

/** Renders a named icon, or nothing when the name is unknown. */
export function renderIcon(name: string | undefined): ReactNode {
    if (!name) {
        return null;
    }

    return ICONS[name] ?? null;
}

/** Value → icon name for status cells. Keys are matched case-insensitively. */
export const STATUS_ICONS: Record<string, StatusIconName> = {
    todo: 'CircleDashed',
    'in_progress': 'Timer',
    'in-progress': 'Timer',
    inprogress: 'Timer',
    done: 'CircleCheck',
    canceled: 'CircleX',
    cancelled: 'CircleX',
};

/** Value → icon name for priority cells. Keys are matched case-insensitively. */
export const PRIORITY_ICONS: Record<string, PriorityIconName> = {
    low: 'ArrowDown',
    medium: 'ArrowRight',
    high: 'ArrowUp',
};

/** Normalise a cell value to the icon-map key shape. */
export function iconKey(value: unknown): string {
    return String(value)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
}
