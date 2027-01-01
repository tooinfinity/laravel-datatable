import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTableError } from './data-table-states';

describe('DataTableError', () => {
    it('renders a React element without treating it as an error map', () => {
        render(<DataTableError error={<strong>Custom failure</strong>} />);

        expect(screen.getByRole('alert')).toContainElement(screen.getByText('Custom failure'));
    });

    it('renders zero as a valid React node', () => {
        render(<DataTableError error={0} />);

        expect(screen.getByRole('alert')).toHaveTextContent('0');
    });

    it('uses the fallback for an empty error map', () => {
        render(<DataTableError error={{}} />);

        expect(screen.getByRole('alert')).toHaveTextContent('Unable to load table results.');
    });

    it('uses the fallback when an error map contains only empty messages', () => {
        render(<DataTableError error={{ field: '' }} />);

        expect(screen.getByRole('alert')).toHaveTextContent('Unable to load table results.');
    });

    it('renders null-prototype error maps', () => {
        const error = Object.assign(Object.create(null) as Record<string, string>, {
            field: 'Request failed',
        });
        render(<DataTableError error={error} />);

        expect(screen.getByRole('alert')).toHaveTextContent('Request failed');
    });
});
