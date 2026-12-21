'use client';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { router, usePage } from '@inertiajs/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './data-table';
import type { DataTableResponse } from './types';

vi.unmock('@tanstack/react-table');

vi.mock('@inertiajs/react', () => ({
    router: {
        visit: vi.fn(),
    },
    usePage: vi.fn(() => ({ props: {} })),
}));

interface TestRow {
    id: number;
    name: string;
    status: string;
    is_admin: boolean;
}

function createData(
    overrides: Partial<DataTableResponse<TestRow>> = {},
): DataTableResponse<TestRow> {
    return {
        data: [
            { id: 1, name: 'Ada', status: 'active', is_admin: true },
            { id: 2, name: 'Linus', status: 'inactive', is_admin: false },
        ],
        meta: {
            current_page: 1,
            per_page: 25,
            from: 1,
            to: 2,
            total: 2,
            last_page: 1,
        },
        query: {
            page: 1,
            per_page: 25,
            search: '',
            sort: [],
            searches: [],
            filters: [],
        },
        columns: [
            { name: 'name', label: 'Name', sortable: true, searchable: true, filterable: true, hidden: false, filter_type: 'text' },
            {
                name: 'status',
                label: 'Status',
                sortable: false,
                searchable: false,
                filterable: true,
                hidden: false,
                filter_type: 'multi_select',
                filter_options: [
                    { value: 'active', label: 'Active' },
                    { value: 'inactive', label: 'Inactive' },
                    { value: 'archived', label: 'Archived' },
                ],
            },
            { name: 'is_admin', label: 'Is Admin', sortable: false, searchable: false, filterable: true, hidden: false, filter_type: 'boolean' },
        ],
        config: {
            debounce: 300,
            per_page_options: [10, 25, 50, 100],
        },
        ...overrides,
    };
}

function latestVisitUrl(): URL {
    const calls = (router.visit as ReturnType<typeof vi.fn>).mock.calls;
    return new URL(calls[calls.length - 1]?.[0] as string, 'http://localhost');
}

function getFilterMenuButton(): HTMLButtonElement {
    const button = screen.getAllByRole('button').find((candidate) => {
        const text = (candidate.textContent ?? '').replace(/\s+/g, '');

        return text === 'Filter' || /^Filter\d+$/.test(text);
    });

    expect(button).toBeDefined();

    return button as HTMLButtonElement;
}

describe('DataTableFilterMenu integration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
        vi.mocked(usePage).mockReturnValue({ props: {} } as never);
        global.location.search = '';
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('supports column search, text filters, clearing, multi-select, boolean filters, and clear all', () => {
        render(<DataTable data={createData()} />);

        const trigger = getFilterMenuButton();
        expect(trigger).toHaveTextContent(/^Filter$/);

        fireEvent.click(trigger);
        expect(screen.getByRole('dialog')).toBeInTheDocument();

        // Per-column search.
        fireEvent.change(screen.getByLabelText('Search Name'), {
            target: { value: 'Ada' },
        });
        expect(trigger.textContent).toContain('1');
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.get('searches[name]')).toBe('Ada');
        expect(latestVisitUrl().searchParams.get('page')).toBe('1');

        // Per-column text filter.
        fireEvent.change(screen.getByLabelText('Filter Name value'), {
            target: { value: 'Ada' },
        });
        expect(trigger.textContent).toContain('2');
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.get('filters[name]')).toBe('Ada');

        // Clearing a column clears both its filter and its search.
        fireEvent.click(screen.getByRole('button', { name: 'Clear Name filter' }));
        act(() => vi.advanceTimersByTime(300));
        const clearedUrl = latestVisitUrl();
        expect(clearedUrl.searchParams.has('filters[name]')).toBe(false);
        expect(clearedUrl.searchParams.has('searches[name]')).toBe(false);
        expect(screen.getByLabelText('Search Name')).toHaveValue('');
        expect(screen.getByLabelText('Filter Name value')).toHaveValue('');
        expect(trigger.textContent).not.toContain('1');

        // Multi-select options stay open and preserve previous selections.
        fireEvent.click(screen.getByRole('checkbox', { name: 'Active' }));
        fireEvent.click(screen.getByRole('checkbox', { name: 'Inactive' }));
        expect(screen.getByRole('checkbox', { name: 'Active' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Inactive' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Archived' })).not.toBeChecked();
        expect(trigger.textContent).toContain('2');
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.getAll('filters[status][]')).toEqual([
            'active',
            'inactive',
        ]);

        // Boolean filter toggles true/false and can be cleared by pressing again.
        const yesButton = screen.getByRole('button', { name: 'Yes' });
        const noButton = screen.getByRole('button', { name: 'No' });
        expect(yesButton).toHaveAttribute('aria-pressed', 'false');
        expect(noButton).toHaveAttribute('aria-pressed', 'false');

        fireEvent.click(yesButton);
        expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.get('filters[is_admin]')).toBe('true');

        fireEvent.click(screen.getByRole('button', { name: 'Yes' }));
        expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );
        fireEvent.click(screen.getByRole('button', { name: 'No' }));
        expect(screen.getByRole('button', { name: 'No' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.get('filters[is_admin]')).toBe('false');

        // Clear all resets every active filter and search.
        fireEvent.click(screen.getByRole('button', { name: 'Clear all' }));
        const resetUrl = latestVisitUrl();
        expect(resetUrl.searchParams.has('filters[status][]')).toBe(false);
        expect(resetUrl.searchParams.has('filters[is_admin]')).toBe(false);
        expect(screen.getByRole('checkbox', { name: 'Active' })).not.toBeChecked();
        expect(screen.getByRole('button', { name: 'No' })).toHaveAttribute(
            'aria-pressed',
            'false',
        );
        expect(getFilterMenuButton().textContent).not.toMatch(/\d/);
    });

    it('replaces single-select values and hides closed menu controls', () => {
        render(
            <DataTable
                data={createData({
                    columns: [
                        {
                            name: 'status',
                            label: 'Status',
                            sortable: false,
                            searchable: false,
                            filterable: true,
                            hidden: false,
                            filter_type: 'select',
                            filter_options: [
                                { value: 'active', label: 'Active' },
                                { value: 'inactive', label: 'Inactive' },
                            ],
                        },
                    ],
                })}
            />,
        );

        const trigger = getFilterMenuButton();
        expect(screen.queryByRole('checkbox', { name: 'Active' })).not.toBeInTheDocument();

        fireEvent.click(trigger);
        fireEvent.click(screen.getByRole('checkbox', { name: 'Active' }));
        expect(screen.getByRole('checkbox', { name: 'Active' })).toBeChecked();
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.get('filters[status]')).toBe('active');

        // Selecting another option replaces the scalar value.
        fireEvent.click(screen.getByRole('checkbox', { name: 'Inactive' }));
        expect(screen.getByRole('checkbox', { name: 'Inactive' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Active' })).not.toBeChecked();
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.get('filters[status]')).toBe('inactive');

        // Pressing an active option again clears it.
        fireEvent.click(screen.getByRole('checkbox', { name: 'Inactive' }));
        expect(screen.getByRole('checkbox', { name: 'Inactive' })).not.toBeChecked();
        act(() => vi.advanceTimersByTime(300));
        expect(latestVisitUrl().searchParams.has('filters[status]')).toBe(false);

        // Closing dismisses the menu and reopening restores state.
        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
        expect(screen.queryByRole('checkbox', { name: 'Active' })).not.toBeInTheDocument();
        expect(trigger).toHaveAttribute('aria-expanded', 'false');

        fireEvent.click(trigger);
        fireEvent.click(screen.getByRole('checkbox', { name: 'Active' }));
        act(() => vi.advanceTimersByTime(300));

        fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
        fireEvent.click(trigger);
        expect(screen.getByRole('checkbox', { name: 'Active' })).toBeChecked();
    });
});
