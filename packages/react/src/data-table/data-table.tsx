'use client';

import { type ReactNode, forwardRef, type ReactElement, type Ref, useMemo, useEffect, useRef } from 'react';
import { type Row, type RowData, type RowSelectionState, flexRender } from '@tanstack/react-table';
import {
    type DataTableCellRenderers,
    type DataTableColumnDef,
    type DataTableErrors,
    type DataTableResponse,
    type DataTableRowActions,
    type DataTableVisitOptions,
    type DataTableBulkAction,
} from './types';
import { type DataTableFeatures } from './table-features';
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
    TableHead,
} from '@/components/ui/table';
import { DataTableToolbar } from './data-table-toolbar';
import { DataTablePagination } from './data-table-pagination';
import { DataTableColumnHeader } from './data-table-column-header';
import { DataTableEmpty } from './data-table-empty';
import { DataTableLoading } from './data-table-loading';
import { DataTableError } from './data-table-error';
import { DataTableActionBar } from './data-table-action-bar';
import { useDataTable, DATA_TABLE_ACTIONS_COLUMN_ID } from './use-data-table';

export interface DataTableProps<TData extends RowData> {
    data: DataTableResponse<TData>;
    children?: ReactNode;
    dataPropName?: string;
    /** Stable, unique URL query namespace for this table. */
    queryKey?: string;
    /** Column definition overrides, matched against the server columns by id. */
    columns?: DataTableColumnDef<TData>[];
    /** Cell renderers keyed by column name. */
    cells?: DataTableCellRenderers<TData>;
    /** Renders a trailing actions cell for every row. */
    actions?: DataTableRowActions<TData>;
    /** Extra content rendered next to the search field. */
    toolbar?: ReactNode;
    /** Replaces the default empty state. */
    empty?: ReactNode;
    /** Derives a stable row id from the row data. */
    rowKey?: (_row: TData, _index: number) => string;
    /** Called when a row is clicked. */
    onRowClick?: (_row: TData, _index: number) => void;
    /** Whether row selection is enabled, or a predicate receiving the row. */
    enableRowSelection?: boolean | ((row: Row<DataTableFeatures, TData>) => boolean);
    /** Callback fired when row selection changes. */
    onRowSelectionChange?: (_selection: RowSelectionState) => void;
    /** Options forwarded to the Inertia `router.visit` call. */
    visitOptions?: DataTableVisitOptions;
    /**
     * Optional explicit endpoint URL for the DataTable visits.
     *
     * When provided, the table visits this URL instead of the current page's
     * pathname. Query parameters already present on the URL are preserved and
     * merged with the DataTable query state. Consumers can pass a Laravel
     * Wayfinder generated URL, e.g. `index.url()`. When omitted, the current
     * page pathname is used.
     */
    url?: string;
    /** Called when the endpoint answered with validation errors. */
    onError?: (_errors: DataTableErrors) => void;
    /** Number of skeleton rows rendered while a visit is in flight. */
    skeletonRows?: number;
    /**
     * Bulk actions offered in the action bar when rows are selected.
     * Requires `enableRowSelection`. No backend bulk-operation endpoints are
     * introduced; actions are handled client side via `onAction`.
     */
    bulkActions?: DataTableBulkAction<TData>[];
}

const DataTableComponent = forwardRef<HTMLTableElement, DataTableProps<Record<string, unknown>>>(
    (
        {
            data,
            children,
            dataPropName = 'data',
            queryKey,
            columns,
            cells,
            actions,
            toolbar,
            empty,
            rowKey,
            onRowClick,
            enableRowSelection,
            onRowSelectionChange,
            visitOptions,
            url,
            onError,
            skeletonRows = 5,
            bulkActions,
            ...props
        },
        ref
    ) => {
        const mergedVisitOptions = useMemo<DataTableVisitOptions>(
            () => ({
                ...visitOptions,
                onError: (errors: DataTableErrors) => {
                    visitOptions?.onError?.(errors);
                    onError?.(errors);
                },
            }),
            [visitOptions, onError]
        );

        const {
            table,
            handlePageChange,
            handlePerPageChange,
            handleSearchChange,
            handleColumnSearchChange,
            handleFilterChange,
            handleClearColumnFilter,
            handleResetFilters,
            handleSortChange,
            isFiltered,
            state,
            perPageOptions,
            columnSearches,
            isLoading,
            rowSelection,
            setRowSelection,
            error,
        } = useDataTable<Record<string, unknown>>({
            data,
            dataPropName,
            queryKey,
            columns,
            cells,
            actions,
            visitOptions: mergedVisitOptions,
            url,
            rowKey,
            enableRowSelection,
            onRowSelectionChange,
        });

        const rows = table.getRowModel().rows;
        const visibleColumnCount = Math.max(
            1,
            table.getAllLeafColumns().filter((column) => column.getIsVisible()).length
        );

        // Accumulates selected row data across server-side pages so bulk
        // actions receive every selected row, not only the rows on the
        // currently loaded page. Selection is stable via row ids, so rows
        // paginated away remain selected; their data is remembered here until
        // they are explicitly deselected. Only accumulates when row selection
        // is enabled.
        const selectedRowsDataRef = useRef<Map<string, Record<string, unknown>>>(new Map());

        useEffect(() => {
            if (!enableRowSelection) {
                return;
            }
            const next = new Map(selectedRowsDataRef.current);
            for (const row of rows) {
                if (row.getIsSelected()) {
                    next.set(row.id, row.original as Record<string, unknown>);
                }
            }
            selectedRowsDataRef.current = next;
        }, [rows, rowSelection, enableRowSelection]);

        // When selection is fully cleared, drop the accumulated row data too.
        useEffect(() => {
            if (!enableRowSelection) {
                return;
            }
            if (rowSelection && Object.keys(rowSelection).length === 0) {
                selectedRowsDataRef.current.clear();
            }
        }, [rowSelection, enableRowSelection]);

        const hasSelection = rowSelection && Object.keys(rowSelection).length > 0;

        // Selected rows: current-page selection read directly from the table
        // (never stale), plus off-page selections accumulated across page
        // visits. Current-page rows override the accumulated ref so a row just
        // selected or deselected is reflected immediately. Empty when row
        // selection is disabled.
        const selectedRows = useMemo(() => {
            if (!enableRowSelection) {
                return [];
            }
            const map = new Map(selectedRowsDataRef.current);
            for (const row of rows) {
                if (row.getIsSelected()) {
                    map.set(row.id, row.original as Record<string, unknown>);
                } else {
                    map.delete(row.id);
                }
            }
            return Array.from(map.values());
        }, [rows, enableRowSelection]);

        const renderTableBody = () => {
            if (isLoading) {
                return <DataTableLoading columns={visibleColumnCount} rows={skeletonRows} />;
            }

            if (rows.length === 0) {
                return <DataTableEmpty columns={visibleColumnCount}>{empty}</DataTableEmpty>;
            }

            return rows.map((row) => (
                <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? 'selected' : undefined}
                    role={onRowClick ? 'button' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={
                        onRowClick
                            ? (e) => {
                                  const target = e.target as HTMLElement | null;
                                  const interactive = target?.closest(
                                      'a, button, input, select, textarea, [role="button"], [role="checkbox"], [role="menuitem"]'
                                  );
                                  if (interactive && interactive !== e.currentTarget) {
                                      return;
                                  }
                                  onRowClick(row.original, row.index);
                              }
                            : undefined
                    }
                    onKeyDown={
                        onRowClick
                            ? (e) => {
                                  if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                                      e.preventDefault();
                                      onRowClick(row.original, row.index);
                                  }
                              }
                            : undefined
                    }
                    className={
                        onRowClick
                            ? 'cursor-pointer border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted focus-visible:outline-none focus-visible:bg-muted/50'
                            : 'border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted'
                    }
                >
                    {row.getVisibleCells().map((cell) => {
                        const align = (
                            cell.column.columnDef.meta?.align ?? 'left'
                        ) as 'left' | 'center' | 'right';

                        const textAlign = {
                            left: 'text-left',
                            center: 'text-center',
                            right: 'text-right',
                        }[align];

                        return (
                            <TableCell
                                key={cell.id}
                                className={`p-4 align-middle ${textAlign}`}
                                onClick={
                                    cell.column.id === DATA_TABLE_ACTIONS_COLUMN_ID
                                        ? (e) => e.stopPropagation()
                                        : undefined
                                }
                            >
                                {flexRender(cell.column.columnDef.cell!, cell.getContext())}
                            </TableCell>
                        );
                    })}
                </TableRow>
            ));
        };

        return (
            <div className="space-y-4">
                <DataTableToolbar
                    table={table}
                    search={state.search}
                    onSearchChange={handleSearchChange}
                    isFiltered={isFiltered}
                    onReset={handleResetFilters}
                    filters={state.filters}
                    columnSearches={columnSearches}
                    onFilterChange={handleFilterChange}
                    onColumnSearchChange={handleColumnSearchChange}
                    onClearFilter={handleClearColumnFilter}
                    sort={state.sort}
                    onSortChange={handleSortChange}
                >
                    {toolbar}
                </DataTableToolbar>

                {error ? (
                    <div className="w-full">
                        <table>
                            <tbody>
                                <DataTableError columns={visibleColumnCount} error={error} />
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="relative w-full overflow-x-auto rounded-md border">
                        <Table ref={ref} className="w-full caption-bottom text-sm" aria-busy={isLoading} {...props}>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <DataTableColumnHeader
                                                key={header.id}
                                                header={header}
                                                column={header.column}
                                            />
                                        ))}
                                        {actions && headerGroup.id === 'header' && (
                                            <TableHead className="px-4 py-3 text-left align-middle" scope="col" />
                                        )}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>{renderTableBody()}</TableBody>
                        </Table>
                    </div>
                )}

                {hasSelection && bulkActions && bulkActions.length > 0 && (
                    <DataTableActionBar
                        selectedRows={selectedRows}
                        onClearSelection={() => setRowSelection({})}
                        bulkActions={bulkActions as DataTableBulkAction<Record<string, unknown>>[]}
                    />
                )}

                <DataTablePagination
                    currentPage={state.page}
                    perPage={state.perPage}
                    onPageChange={handlePageChange}
                    onPerPageChange={handlePerPageChange}
                    perPageOptions={perPageOptions}
                    totalPages={data.meta.last_page}
                    totalItems={data.meta.total}
                    resultRange={data.meta}
                    selectedCount={table.getSelectedRowModel().rows.length}
                />

                {children}
            </div>
        );
    }
);

export const DataTable = Object.assign(
    DataTableComponent as <TData extends RowData>(
        props: DataTableProps<TData> & { ref?: Ref<HTMLTableElement> }
    ) => ReactElement | null,
    { displayName: 'DataTable' }
);
