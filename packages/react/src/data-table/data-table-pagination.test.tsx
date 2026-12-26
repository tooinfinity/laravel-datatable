'use client';

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataTablePagination } from './data-table-pagination';

describe('DataTablePagination', () => {
    it('shows the selection count on the left, muted and un-emphasized', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
                selectedCount={0}
            />
        );

        const status = screen.getByRole('status');
        expect(status).toHaveAttribute('aria-live', 'polite');
        expect(status).toHaveTextContent('0 rows selected.');
        expect(status).toHaveClass('text-muted-foreground');
        expect(status).not.toHaveClass('font-medium');
        expect(status).not.toHaveClass('text-foreground');
    });

    it('shows the selection count when rows are selected', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
                selectedCount={3}
            />
        );

        expect(screen.getByRole('status')).toHaveTextContent('3 of 250 row(s) selected.');
    });

    it('shows a count-only summary when rows remain selected but the result set is empty', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={1}
                totalItems={0}
                selectedCount={2}
            />
        );

        expect(screen.getByRole('status')).toHaveTextContent('2 row(s) selected.');
    });

    it('renders exactly four navigation controls: first, previous, next, last', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
            />
        );

        expect(screen.getByRole('button', { name: 'First page' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Previous page' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Last page' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Page 1' })).not.toBeInTheDocument();
    });

    it('keeps the page-size selector and page information', () => {
        render(
            <DataTablePagination
                currentPage={3}
                perPage={25}
                onPageChange={vi.fn()}
                onPerPageChange={vi.fn()}
                perPageOptions={[10, 25, 50, 100]}
                totalPages={10}
                totalItems={250}
            />
        );

        expect(screen.getByRole('combobox', { name: 'Rows per page' })).toBeInTheDocument();
        expect(screen.getByText(/Page 3 of 10/)).toBeInTheDocument();
    });

    it('disables navigation controls at pagination boundaries', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
            />
        );

        expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    });

    it('keeps controls visible but disabled at the last page', () => {
        render(
            <DataTablePagination
                currentPage={10}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
            />
        );

        expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Last page' })).toBeInTheDocument();
    });

    it('lets the control buttons wrap predictably instead of forcing page overflow', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
            />
        );

        const pageInfo = screen.getByText(/Page 1 of 10/);
        const controls = pageInfo.parentElement?.closest('[class*="flex-wrap"]');
        expect(controls).toBeInTheDocument();
        expect(controls!.className).toContain('flex-wrap');
    });

    it('keeps existing pagination interactions working', () => {
        const onPageChange = vi.fn();
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={onPageChange}
                totalPages={10}
                totalItems={250}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
        expect(onPageChange).toHaveBeenCalledWith(2);
    });

    it('exposes the pagination controls as a navigation landmark labelled "Pagination"', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
            />
        );

        expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    });

    it('uses text-xs for footer typography', () => {
        render(
            <DataTablePagination
                currentPage={1}
                perPage={25}
                onPageChange={vi.fn()}
                totalPages={10}
                totalItems={250}
            />
        );

        const status = screen.getByRole('status');
        expect(status.parentElement).toHaveClass('text-xs');
    });
});
