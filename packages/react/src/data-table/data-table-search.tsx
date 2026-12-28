'use client';

import React from 'react';
import { Input } from '@/components/ui/input';
import { dataTableInputClass } from './data-table-styles';

export interface DataTableSearchProps {
    /** Current global search value. */
    value: string;
    /** Fired on every keystroke (the consumer debounces and issues the reload). */
    onChange: (_value: string) => void;
    /** Placeholder text shown when the input is empty. */
    placeholder?: string;
    /** Accessible name for the input. */
    ariaLabel?: string;
}

/**
 * Plain debounced search input.
 *
 * The consumer owns debouncing and the `router.get` partial reload; this
 * component only reports input changes.
 */
export function DataTableSearch({
    value,
    onChange,
    placeholder = 'Search titles...',
    ariaLabel = 'Search',
}: DataTableSearchProps) {
    return (
        <Input
            placeholder={placeholder}
            value={value}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
            className={`${dataTableInputClass} w-full min-w-[180px] sm:w-[224px]`}
            aria-label={ariaLabel}
        />
    );
}
