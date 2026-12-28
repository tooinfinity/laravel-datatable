'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { InputHTMLAttributes } from 'react';
import { dataTableCheckboxClass } from './data-table-styles';

export interface DataTableCheckboxProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
    /** Whether the checkbox is checked. */
    checked?: boolean;
    /** Whether the checkbox shows the indeterminate (mixed) state. */
    indeterminate?: boolean;
    /** Fired with the next checked state. */
    onCheckedChange?: (_checked: boolean) => void;
}

/**
 * Package-owned styled checkbox.
 *
 * The compatibility checkbox shim is a plain native input, so the visual box,
 * check mark, and indeterminate dash live here instead of in the protected
 * primitive.
 */
export const DataTableCheckbox = forwardRef<HTMLInputElement, DataTableCheckboxProps>(
    function DataTableCheckbox(
        { checked = false, indeterminate = false, onCheckedChange, className = '', ...props },
        ref
    ) {
        const internalRef = useRef<HTMLInputElement>(null);

        useImperativeHandle(
            ref,
            () => internalRef.current as HTMLInputElement
        );

        useEffect(() => {
            if (internalRef.current) {
                internalRef.current.indeterminate = indeterminate;
            }
        }, [indeterminate]);

        const active = checked || indeterminate;

        return (
            <span className="relative inline-flex h-4 w-4 shrink-0 items-center justify-center align-middle">
                <input
                    ref={internalRef}
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => onCheckedChange?.(event.target.checked)}
                    className={`${dataTableCheckboxClass} ${
                        active ? 'border-primary bg-primary' : 'border-input'
                    } ${className}`}
                    {...props}
                />
                {indeterminate ? (
                    <svg
                        className="pointer-events-none absolute h-3 w-3 text-primary-foreground"
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M4 8h8"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                ) : (
                    <svg
                        className={`pointer-events-none absolute h-3 w-3 text-primary-foreground transition-opacity ${
                            checked ? 'opacity-100' : 'opacity-0'
                        }`}
                        viewBox="0 0 16 16"
                        fill="none"
                        aria-hidden="true"
                    >
                        <path
                            d="m3.5 8 3 3 6-6"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                )}
            </span>
        );
    }
);

DataTableCheckbox.displayName = 'DataTableCheckbox';
