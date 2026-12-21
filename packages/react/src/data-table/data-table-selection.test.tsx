'use client';

import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { usePage } from '@inertiajs/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTable } from './data-table';
import { DataTableActionBar } from './data-table-action-bar';
import { getDataTableSelectColumn } from './data-table-selection';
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
}

function createData(
    rows: TestRow[] = [
        { id: 1, name: 'Ada', status: 'active' },
        { id: 2, name: 'Linus', status: 'inactive' },
    ],
    overrides: Partial<DataTableResponse<TestRow>> = {},
): DataTableResponse<TestRow> {
    return {
        data: rows,
        meta: {
            current_page: 1,
            per_page: 25,
            from: 1,
            to: rows.length,
            total: rows.length,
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
            { name: 'id', label: 'ID', sortable: false, searchable: false, filterable: false, hidden: false },
            { name: 'name', label: 'Name', sortable: true, searchable: true, filterable: false, hidden: false },
            { name: 'status', label: 'Status', sortable: false, searchable: false, filterable: false, hidden: false },
        ],
        config: {
            debounce: 300,
            per_page_options: [10, 25, 50, 100],
        },
        ...overrides,
    };
}

describe('DataTable built-in selection and bulk actions', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(usePage).mockReturnValue({ props: {} } as never);
        global.location.search = '';
    });

    it('prepends a selection column and shows contextual bulk actions with selected ids', () => {
        render(
            <DataTable
                data={createData()}
                rowKey={(row) => `row:${row.id}`}
                selection={{
                    selectAllLabel: 'Select all rows',
                    selectRowLabel: (row) => `Select ${row.name}`,
                }}
                bulkActions={({ selectedCount, selectedIds, clearSelection }) => (
                    <button type="button" onClick={clearSelection}>
                        Archive {selectedCount} ({selectedIds.join(',')})
                    </button>
                )}
            />,
        );

        const selectAll = screen.getByRole('checkbox', { name: 'Select all rows' });
        expect(selectAll).not.toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Select Ada' })).not.toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Select Linus' })).not.toBeChecked();
        expect(screen.queryByRole('region', { name: 'Bulk actions' })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('checkbox', { name: 'Select Ada' }));

        expect(screen.getByRole('checkbox', { name: 'Select Ada' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toHaveAttribute(
            'aria-checked',
            'mixed',
        );

        const actionBar = screen.getByRole('region', { name: 'Bulk actions' });
        expect(within(actionBar).getByText('1 selected')).toBeInTheDocument();
        expect(
            within(actionBar).getByRole('button', { name: 'Archive 1 (row:1)' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('1 of 2 row(s) selected.');

        fireEvent.click(screen.getByRole('button', { name: 'Archive 1 (row:1)' }));

        expect(screen.queryByRole('region', { name: 'Bulk actions' })).not.toBeInTheDocument();
        expect(screen.queryByRole('checkbox', { name: 'Select Ada' })).not.toBeChecked();
        expect(screen.getByRole('status')).toHaveTextContent('Showing 1 to 2 of 2 results');
    });

    it('selects and clears all page rows from the header checkbox', () => {
        render(
            <DataTable
                data={createData()}
                selection={{
                    selectAllLabel: 'Select all rows',
                    selectRowLabel: (row) => `Select ${row.name}`,
                }}
                bulkActions={<span>Static bulk action</span>}
            />,
        );

        fireEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));

        expect(screen.getByRole('checkbox', { name: 'Select Ada' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Select Linus' })).toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toBeChecked();

        const actionBar = screen.getByRole('region', { name: 'Bulk actions' });
        expect(within(actionBar).getByText('2 selected')).toBeInTheDocument();
        expect(within(actionBar).getByText('Static bulk action')).toBeInTheDocument();

        fireEvent.click(within(actionBar).getByRole('button', { name: 'Clear selection' }));

        expect(screen.queryByRole('region', { name: 'Bulk actions' })).not.toBeInTheDocument();
        expect(screen.getByRole('checkbox', { name: 'Select Ada' })).not.toBeChecked();
        expect(screen.getByRole('checkbox', { name: 'Select all rows' })).not.toBeChecked();
    });

    it('does not trigger row clicks when toggling a selection checkbox', () => {
        const onRowClick = vi.fn();

        render(
            <DataTable
                data={createData()}
                onRowClick={onRowClick}
                selection={{ selectRowLabel: (row) => `Select ${row.name}` }}
            />,
        );

        fireEvent.click(screen.getByRole('checkbox', { name: 'Select Ada' }));

        expect(onRowClick).not.toHaveBeenCalled();
        expect(screen.getByRole('checkbox', { name: 'Select Ada' })).toBeChecked();
    });

    it('keeps selected ids derived from the full selection state across server pages', () => {
        const pageOne = createData(
            [{ id: 1, name: 'Ada', status: 'active' }],
            {
                meta: { current_page: 1, per_page: 1, from: 1, to: 1, total: 2, last_page: 2 },
                query: {
                    page: 1,
                    per_page: 1,
                    search: '',
                    sort: [],
                    searches: [],
                    filters: [],
                },
            },
        );
        const pageTwo = createData(
            [{ id: 2, name: 'Linus', status: 'inactive' }],
            {
                meta: { current_page: 2, per_page: 1, from: 2, to: 2, total: 2, last_page: 2 },
                query: {
                    page: 2,
                    per_page: 1,
                    search: '',
                    sort: [],
                    searches: [],
                    filters: [],
                },
            },
        );

        const bulkActions = ({ selectedIds }: { selectedIds: string[] }) => (
            <span data-testid="selected-ids">{selectedIds.join(',')}</span>
        );

        const { rerender } = render(
            <DataTable
                data={pageOne}
                rowKey={(row) => `row:${row.id}`}
                selection={{ selectRowLabel: (row) => `Select ${row.name}` }}
                bulkActions={bulkActions}
            />,
        );

        fireEvent.click(screen.getByRole('checkbox', { name: 'Select Ada' }));
        expect(screen.getByTestId('selected-ids')).toHaveTextContent('row:1');

        rerender(
            <DataTable
                data={pageTwo}
                rowKey={(row) => `row:${row.id}`}
                selection={{ selectRowLabel: (row) => `Select ${row.name}` }}
                bulkActions={bulkActions}
            />,
        );

        expect(screen.getByText('1 selected')).toBeInTheDocument();
        expect(screen.getByTestId('selected-ids')).toHaveTextContent('row:1');

        fireEvent.click(screen.getByRole('checkbox', { name: 'Select Linus' }));

        expect(screen.getByText('2 selected')).toBeInTheDocument();
        expect(screen.getByTestId('selected-ids')).toHaveTextContent('row:1,row:2');
    });

    it('does not render a selection column when selection is disabled', () => {
        render(<DataTable data={createData()} selection={{ enabled: false }} />);

        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
        expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    });

    it('exposes a reusable selection column helper', () => {
        const column = getDataTableSelectColumn<TestRow>({
            columnId: 'row-select',
            selectAllLabel: 'Select all rows',
            selectRowLabel: (row) => `Select ${row.name}`,
        });

        expect(column.id).toBe('row-select');
        expect(column.enableSorting).toBe(false);
        expect(column.enableHiding).toBe(false);
        expect(column.meta).toMatchObject({ client_only: true, align: 'center' });
    });

    it('renders standalone action bars with selected count and clear control', () => {
        const onClearSelection = vi.fn();

        const { rerender } = render(
            <DataTableActionBar selectedCount={0} onClearSelection={onClearSelection}>
                <button type="button">Archive</button>
            </DataTableActionBar>,
        );

        expect(screen.queryByRole('region', { name: 'Bulk actions' })).not.toBeInTheDocument();

        act(() => {
            rerender(
                <DataTableActionBar selectedCount={3} onClearSelection={onClearSelection}>
                    <button type="button">Archive</button>
                </DataTableActionBar>,
            );
        });

        expect(screen.getByText('3 selected')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
        expect(onClearSelection).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('button', { name: 'Archive' })).toBeInTheDocument();
    });
});
