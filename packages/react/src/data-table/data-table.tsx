'use client';

import { forwardRef, type ReactElement, type Ref, useMemo } from 'react';
import { flexRender, type RowData } from '@tanstack/react-table';
import {
    type DataTableErrors,
    type DataTableVisitOptions,
} from './types';
import {
    Table,
    TableHeader,
    TableBody,
    TableRow,
    TableCell,
} from './ui/table';
import { DataTableToolbar } from './data-table-toolbar';
import { DataTablePagination } from './data-table-pagination';
import { DataTableColumnHeader } from './data-table-column-header';
import { DataTableEmpty } from './data-table-empty';
import { DataTableActionBar } from './data-table-action-bar';
import { DataTableError, DataTableLoading } from './data-table-states';
import { useDataTable, DATA_TABLE_ACTIONS_COLUMN_ID } from './use-data-table';
import { type DataTableProps } from './types';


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
            onQueryChange,
            isLoading: externalLoading = false,
            error: externalError,
            selectedActions,
            skeletonRows = 5,
            ...props
        },
        ref
    ) => {
        const hasExternalError = externalError !== null && externalError !== undefined;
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
            isFiltered,
            state,
            perPageOptions,
            columnSearches,
            isLoading,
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
            onQueryChange,
        });

        const rows = table.getRowModel().rows;
        const visibleColumnCount = Math.max(
            1,
            table.getAllLeafColumns().filter((column) => column.getIsVisible()).length
        );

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
                >
                    {toolbar}
                </DataTableToolbar>
                {hasExternalError && <DataTableError error={externalError} />}
                {!hasExternalError && error && <DataTableError error={error} />}
                <div className="rounded-md border">
                    <Table ref={ref} className="w-full caption-bottom text-sm" aria-busy={externalLoading || isLoading} {...props}>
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
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {externalLoading || isLoading ? (
                                <DataTableLoading rows={skeletonRows} columns={visibleColumnCount} />
                            ) : rows.length === 0 ? (
                                <DataTableEmpty columns={visibleColumnCount}>
                                    {empty}
                                </DataTableEmpty>
                            ) : (
                                rows.map((row) => (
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
                                                    {flexRender(
                                                        cell.column.columnDef.cell!,
                                                        cell.getContext()
                                                    )}
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
                {enableRowSelection && table.getSelectedRowModel().rows.length > 0 && (
                    <DataTableActionBar
                        selectedCount={table.getSelectedRowModel().rows.length}
                        onClearSelection={() => table.resetRowSelection()}
                    >
                        {selectedActions?.({
                            rows: table.getSelectedRowModel().rows.map((row) => row.original),
                            clearSelection: () => table.resetRowSelection(),
                        })}
                    </DataTableActionBar>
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
