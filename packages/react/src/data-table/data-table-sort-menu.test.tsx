'use client';

import { fireEvent, render, screen } from '@testing-library/react';
import { router, usePage } from '@inertiajs/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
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
    email: string;
    status: string;
}

function createData(
    overrides: Partial<DataTableResponse<TestRow>> = {},
): DataTableResponse<TestRow> {
    return {
        data: [
            { id: 1, name: 'Ada', email: 'ada@example.com', status: 'active' },
            { id: 2, name: 'Linus', email: 'linus@example.com', status: 'inactive' },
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
            { name: 'name', label: 'Name', sortable: true, searchable: false, filterable: false, hidden: false },
            { name: 'email', label: 'Email', sortable: true, searchable: false, filterable: false, hidden: false },
            { name: 'status', label: 'Status', sortable: true, searchable: false, filterable: false, hidden: false },
        ],
        config: {
            debounce: 300,
            max_sorts: 2,
            per_page_options: [10, 25, 50, 100],
        },
        ...overrides,
    };
}

function getSortMenuButton(): HTMLButtonElement {
    const button = screen.getAllByRole('button').find((candidate) => {
        const text = (candidate.textContent ?? '').replace(/\s+/g, '');

        return text === 'Sort' || /^Sort\d+$/.test(text);
    });

    expect(button).toBeDefined();

    return button as HTMLButtonElement;
}

function lastSortParam(): string | null {
    const calls = (router.visit as ReturnType<typeof vi.fn>).mock.calls;
    const url = calls[calls.length - 1]?.[0] as string;

    return new URL(url, 'http://localhost').searchParams.get('sort');
}

describe('DataTableSortMenu', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(usePage).mockReturnValue({ props: {} } as never);
        global.location.search = '';
    });

    it('adds, reorders, toggles, removes, and resets sorts through the existing visit path', () => {
        render(<DataTable data={createData()} />);

        const trigger = getSortMenuButton();
        expect(trigger).toHaveTextContent(/^Sort$/);

        fireEvent.click(trigger);
        expect(screen.getByText('No sorting applied.')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Add sort' }));
        expect(lastSortParam()).toBe('name');
        expect(trigger.textContent).toContain('1');
        expect(
            screen.getByRole('button', { name: 'Sort Name direction: ascending' }),
        ).toBeInTheDocument();

        // Multi-sort up to the backend-provided max_sorts value.
        fireEvent.click(screen.getByRole('button', { name: 'Add sort' }));
        expect(lastSortParam()).toBe('name,email');
        expect(trigger.textContent).toContain('2');
        expect(screen.getByRole('button', { name: 'Add sort' })).toBeDisabled();
        expect(screen.getByText('Up to 2 sorts')).toBeInTheDocument();

        // Direction toggles keep their position in the multi-sort order.
        fireEvent.click(
            screen.getByRole('button', { name: 'Sort Name direction: ascending' }),
        );
        expect(lastSortParam()).toBe('-name,email');
        expect(
            screen.getByRole('button', { name: 'Sort Name direction: descending' }),
        ).toBeInTheDocument();

        // Reordering changes the priority sent to Laravel.
        fireEvent.click(screen.getByRole('button', { name: 'Move Email sort up' }));
        expect(lastSortParam()).toBe('email,-name');

        // Changing a sort's column keeps the sort slot and uses its first direction.
        fireEvent.change(screen.getByRole('combobox', { name: 'Email sort column' }), {
            target: { value: 'status' },
        });
        expect(lastSortParam()).toBe('status,-name');

        fireEvent.click(screen.getByRole('button', { name: 'Remove Status sort' }));
        expect(lastSortParam()).toBe('-name');

        fireEvent.click(screen.getByRole('button', { name: 'Reset sorting' }));
        expect(lastSortParam()).toBeNull();
        expect(screen.getByText('No sorting applied.')).toBeInTheDocument();
        expect(trigger.textContent).not.toContain('1');
    });

    it('honors a single-sort limit when max_sorts is 1', () => {
        render(
            <DataTable
                data={createData({
                    config: {
                        debounce: 300,
                        max_sorts: 1,
                        per_page_options: [10, 25, 50, 100],
                    },
                })}
            />,
        );

        fireEvent.click(getSortMenuButton());
        fireEvent.click(screen.getByRole('button', { name: 'Add sort' }));

        expect(screen.getByRole('button', { name: 'Add sort' })).toBeDisabled();
        expect(screen.getByText('Up to 1 sort')).toBeInTheDocument();
        expect(lastSortParam()).toBe('name');
    });

    it('renders nothing when no column is sortable', () => {
        render(
            <DataTable
                data={createData({
                    columns: [
                        { name: 'name', label: 'Name', sortable: false, searchable: false, filterable: false, hidden: false },
                    ],
                })}
            />,
        );

        expect(
            screen.queryByRole('button', { name: /^Sort( \d+)?$/ }),
        ).not.toBeInTheDocument();
    });
});
