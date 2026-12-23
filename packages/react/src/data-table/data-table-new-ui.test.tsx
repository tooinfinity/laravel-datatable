'use client';

import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useRef, useMemo } from 'react';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DataTableSelectionCell } from './data-table-selection';
import { DataTableFilterMenu } from './data-table-filter-menu';
import { DataTableColumnMenu } from './data-table-column-menu';
import { DataTableActionBar } from './data-table-action-bar';
import { useDataTable } from './use-data-table';
import type { DataTableResponse } from './types';
import type { DataTableColumnMeta } from './table-features';

vi.unmock('@tanstack/react-table');

vi.mock('@inertiajs/react', () => ({
    router: {
        visit: vi.fn(),
    },
    usePage: vi.fn(() => ({ props: {} })),
}));

interface User {
    id: number;
    name: string;
    status: string;
}

function createData(overrides: Partial<DataTableResponse<User>> = {}): DataTableResponse<User> {
    return {
        data: [
            { id: 1, name: 'Ada', status: 'active' },
            { id: 2, name: 'Linus', status: 'inactive' },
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
            { name: 'id', label: 'ID', sortable: false, searchable: false, filterable: false, hidden: false },
            { name: 'name', label: 'Name', sortable: true, searchable: true, filterable: true, filter_type: 'text', hidden: false },
            { name: 'status', label: 'Status', sortable: false, searchable: false, filterable: false, hidden: false },
        ],
        config: {
            debounce: 300,
            per_page_options: [10, 25, 50, 100],
        },
        ...overrides,
    };
}

type FilterTable = {
    getAllLeafColumns: () => Array<{
        id: string;
        columnDef: { header?: unknown; meta?: DataTableColumnMeta };
    }>;
};

function filterTable(columns: Array<{
    id: string;
    header: string;
    meta: DataTableColumnMeta;
}>): FilterTable {
    return {
        getAllLeafColumns: () =>
            columns.map(({ id, header, meta }) => ({ id, columnDef: { header, meta } })),
    };
}

describe('DataTableSelectionCell (row checkbox toggle)', () => {
    it('invokes toggleSelected with the checked value when clicked', () => {
        const toggleSelected = vi.fn();
        const row = {
            getIsSelected: () => false,
            toggleSelected,
            original: { id: 1, name: 'Ada', status: 'active' },
            index: 0,
        } as unknown as Parameters<typeof DataTableSelectionCell<User>>[0]['row'];

        render(<DataTableSelectionCell<User> row={row} />);

        const checkbox = screen.getByRole('checkbox');
        expect(checkbox).not.toBeChecked();

        fireEvent.click(checkbox);

        expect(toggleSelected).toHaveBeenCalledWith(true);
    });
});

describe('DataTableFilterMenu eligibility', () => {
    const onFilterChange = vi.fn();
    const onClearFilter = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('only offers filterable columns in the Add filter list', async () => {
        const user = userEvent.setup();
        const table = filterTable([
            { id: 'name', header: 'Name', meta: { filterable: true, filter_type: 'text', filter_options: [] } },
            {
                id: 'status',
                header: 'Status',
                meta: {
                    filterable: true,
                    filter_type: 'select',
                    filter_options: [{ value: 'active', label: 'Active' }],
                },
            },
            { id: 'id', header: 'ID', meta: { filterable: false, filter_type: null } },
            { id: 'actions', header: 'Actions', meta: { client_only: true } },
        ]);

        render(
            <DataTableFilterMenu
                table={table}
                filters={{}}
                onFilterChange={onFilterChange}
                onClearFilter={onClearFilter}
            />
        );

        await user.click(screen.getByRole('button', { name: /Filters/ }));

        // Filterable columns are offered.
        expect(screen.getByText('Name')).toBeInTheDocument();
        expect(screen.getByText('Status')).toBeInTheDocument();

        // Non-filterable columns are excluded.
        expect(screen.queryByText('ID')).not.toBeInTheDocument();
        expect(screen.queryByText('Actions')).not.toBeInTheDocument();
    });

    it('excludes columns with null filter_type even when filterable', () => {
        const table = filterTable([
            { id: 'mixed', header: 'Mixed', meta: { filterable: true, filter_type: null } },
        ]);

        render(
            <DataTableFilterMenu
                table={table}
                filters={{}}
                onFilterChange={vi.fn()}
                onClearFilter={vi.fn()}
            />
        );

        expect(screen.queryByText('Mixed')).not.toBeInTheDocument();
    });
});

describe('DataTableColumnMenu sort actions', () => {
    const sortableColumn = {
        getCanSort: () => true,
        getIsSorted: () => false,
        getIsVisible: () => true,
        clearSorting: vi.fn(),
        toggleSorting: vi.fn(),
        toggleVisibility: vi.fn(),
        columnDef: { header: 'Name' },
        id: 'name',
    } as unknown as Parameters<typeof DataTableColumnMenu<User>>[0]['column'];

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('invokes clearSorting for Clear sorting', async () => {
        const user = userEvent.setup();
        render(<DataTableColumnMenu<User> column={sortableColumn} />);

        await user.click(screen.getByRole('button', { name: /Column menu for Name/ }));
        await user.click(screen.getByText('Clear sorting'));

        expect(sortableColumn.clearSorting).toHaveBeenCalledTimes(1);
        expect(sortableColumn.toggleSorting).not.toHaveBeenCalled();
    });

    it('invokes toggleSorting ascending for Sort ascending', async () => {
        const user = userEvent.setup();
        render(<DataTableColumnMenu<User> column={sortableColumn} />);

        await user.click(screen.getByRole('button', { name: /Column menu for Name/ }));
        await user.click(screen.getByText('Sort ascending'));

        expect(sortableColumn.toggleSorting).toHaveBeenCalledWith(false, true);
    });

    it('invokes toggleSorting descending for Sort descending', async () => {
        const user = userEvent.setup();
        render(<DataTableColumnMenu<User> column={sortableColumn} />);

        await user.click(screen.getByRole('button', { name: /Column menu for Name/ }));
        await user.click(screen.getByText('Sort descending'));

        expect(sortableColumn.toggleSorting).toHaveBeenCalledWith(true, true);
    });
});

describe('DataTableActionBar disabled actions', () => {
    const onAction = vi.fn();
    const onClearSelection = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('does not execute a disabled action from the More menu', async () => {
        const user = userEvent.setup();
        render(
            <DataTableActionBar<User>
                selectedRows={[{ id: 1, name: 'Ada', status: 'active' }]}
                onClearSelection={onClearSelection}
                bulkActions={[
                    { label: 'Archive', onAction },
                    { label: 'Delete', onAction, disabled: true },
                ]}
            />
        );

        await user.click(screen.getByRole('button', { name: /More/ }));
        await user.click(screen.getByText('Delete'));

        expect(onAction).not.toHaveBeenCalled();
    });

    it('still executes an enabled action from the More menu', async () => {
        const user = userEvent.setup();
        render(
            <DataTableActionBar<User>
                selectedRows={[{ id: 1, name: 'Ada', status: 'active' }]}
                onClearSelection={onClearSelection}
                bulkActions={[
                    { label: 'Archive', onAction },
                    { label: 'Delete', onAction, disabled: true },
                ]}
            />
        );

        await user.click(screen.getByRole('button', { name: /More/ }));
        await user.click(screen.getByText('Archive'));

        expect(onAction).toHaveBeenCalledWith([{ id: 1, name: 'Ada', status: 'active' }]);
    });
});

// Cross-page selection: selected row data is accumulated across page changes
// so bulk actions receive every selected row, not only the current page.
describe('DataTable bulk actions across server-side pages', () => {
    const onBulkAction = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        onBulkAction.mockClear();
    });

    function PageTable({ page }: { page: User[] }) {
        // Mirrors DataTable's accumulation of selected row data across pages.
        const selectedRef = useRef<Map<number, User>>(new Map());
        const data = useMemo(() => createData({ data: page }), [page]);
        const { table, setRowSelection, rowSelection } = useDataTable<User>({
            data,
            enableRowSelection: true,
            rowKey: (row) => String(row.id),
        });

        useEffect(() => {
            const next = new Map(selectedRef.current);
            for (const row of table.getRowModel().rows) {
                if (row.getIsSelected()) {
                    next.set(row.original.id, row.original);
                }
            }
            selectedRef.current = next;
        }, [table.getRowModel().rows, rowSelection]);

        useEffect(() => {
            if (rowSelection && Object.keys(rowSelection).length === 0) {
                selectedRef.current.clear();
            }
        }, [rowSelection]);

        // Selected rows: current page read directly from the table (never
        // stale), plus off-page rows accumulated across page visits.
        const selectedRows = useMemo(() => {
            const map = new Map(selectedRef.current);
            for (const row of table.getRowModel().rows) {
                if (row.getIsSelected()) {
                    map.set(row.original.id, row.original);
                } else {
                    map.delete(row.original.id);
                }
            }
            return Array.from(map.values());
        }, [table.getRowModel().rows, rowSelection]);
        const hasSelection = selectedRows.length > 0;

        return (
            <div>
                <table>
                    <thead>
                        <tr>
                            <th>Select</th>
                            <th>Name</th>
                        </tr>
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id}>
                                <td>
                                    <input
                                        type="checkbox"
                                        checked={row.getIsSelected()}
                                        onChange={(e) => row.toggleSelected(e.target.checked)}
                                    />
                                </td>
                                <td>{row.original.name}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {hasSelection && (
                    <DataTableActionBar<User>
                        selectedRows={selectedRows}
                        onClearSelection={() => {
                            setRowSelection({});
                            selectedRef.current.clear();
                        }}
                        bulkActions={[{ label: 'Delete', onAction: onBulkAction }]}
                    />
                )}
            </div>
        );
    }

    it('passes all selected rows across page changes to the bulk action', async () => {
        const user = userEvent.setup();
        const page1 = [
            { id: 1, name: 'Ada', status: 'active' },
            { id: 2, name: 'Linus', status: 'inactive' },
        ];
        const page2 = [
            { id: 3, name: 'Bob', status: 'active' },
            { id: 4, name: 'Kathleen', status: 'active' },
        ];

        const { rerender } = render(<PageTable page={page1} />);

        // Select Ada on page 1.
        await user.click(screen.getAllByRole('checkbox')[0]);

        // Switch to page 2: Ada remains selected (cross-page), then select Bob.
        rerender(<PageTable page={page2} />);
        await user.click(screen.getAllByRole('checkbox')[0]);

        await user.click(screen.getByRole('button', { name: /Delete/ }));

        expect(onBulkAction).toHaveBeenCalledWith([
            { id: 1, name: 'Ada', status: 'active' },
            { id: 3, name: 'Bob', status: 'active' },
        ]);
    });

    it('clears the accumulated selection when Select none is used', async () => {
        const user = userEvent.setup();
        const page1 = [
            { id: 1, name: 'Ada', status: 'active' },
            { id: 2, name: 'Linus', status: 'inactive' },
        ];
        const page2 = [{ id: 3, name: 'Bob', status: 'active' }];

        const { rerender } = render(<PageTable page={page1} />);
        await user.click(screen.getAllByRole('checkbox')[0]);

        rerender(<PageTable page={page2} />);

        // Select none clears selection across pages.
        await user.click(screen.getByRole('button', { name: /Clear selection/ }));

        // Action bar no longer shown (no selection).
        expect(screen.queryByRole('button', { name: /Delete/ })).not.toBeInTheDocument();
    });
});
