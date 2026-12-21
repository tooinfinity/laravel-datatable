import { describe, expect, it } from 'vitest';
import {
    filterValueCount,
    filterValueMatches,
    getActiveFilterCount,
    isFilterActive,
    normalizeBooleanFilterValue,
    updateMultiSelectFilterValue,
    updateSelectFilterValue,
} from './data-table-filter-utils';

describe('data-table filter utilities', () => {
    it('matches string and numeric option values for scalar and array filters', () => {
        expect(filterValueMatches('1', 1)).toBe(true);
        expect(filterValueMatches(1, '1')).toBe(true);
        expect(filterValueMatches(['1', '2'], 2)).toBe(true);
        expect(filterValueMatches(['1', '2'], 3)).toBe(false);
        expect(filterValueMatches(undefined, 'active')).toBe(false);
    });

    it('counts active scalar and array filter values', () => {
        expect(isFilterActive('')).toBe(false);
        expect(isFilterActive(null)).toBe(false);
        expect(isFilterActive([])).toBe(false);
        expect(isFilterActive(['active'])).toBe(true);
        expect(filterValueCount(['active', 'inactive'])).toBe(2);
        expect(filterValueCount(false)).toBe(1);
        expect(filterValueCount('')).toBe(0);
    });

    it('normalizes boolean query values', () => {
        expect(normalizeBooleanFilterValue(true)).toBe('true');
        expect(normalizeBooleanFilterValue('true')).toBe('true');
        expect(normalizeBooleanFilterValue('1')).toBe('true');
        expect(normalizeBooleanFilterValue(false)).toBe('false');
        expect(normalizeBooleanFilterValue('false')).toBe('false');
        expect(normalizeBooleanFilterValue('0')).toBe('false');
        expect(normalizeBooleanFilterValue('other')).toBeUndefined();
    });

    it('updates scalar select filters and preserves array filters', () => {
        expect(updateSelectFilterValue('active', 'inactive', true)).toBe('inactive');
        expect(updateSelectFilterValue('active', 'active', false)).toBeUndefined();
        expect(updateSelectFilterValue(['active', 'inactive'], 'archived', true)).toEqual([
            'active',
            'inactive',
            'archived',
        ]);
        expect(updateSelectFilterValue(['active', 'inactive'], 'active', false)).toEqual([
            'inactive',
        ]);
        expect(updateSelectFilterValue(['active'], 'active', false)).toBeUndefined();
    });

    it('updates multi-select filters as arrays', () => {
        expect(updateMultiSelectFilterValue(undefined, 'active', true)).toEqual(['active']);
        expect(updateMultiSelectFilterValue(['active'], 'inactive', true)).toEqual([
            'active',
            'inactive',
        ]);
        expect(updateMultiSelectFilterValue(['active', 'inactive'], 'active', false)).toEqual([
            'inactive',
        ]);
        expect(updateMultiSelectFilterValue(['active'], 'active', false)).toBeUndefined();
    });

    it('sums filter counts and column searches for filterable columns only', () => {
        const columns = [
            {
                columnId: 'name',
                label: 'Name',
                canSearch: true,
                canFilter: true,
                filterType: 'text' as const,
                filterOptions: [],
            },
            {
                columnId: 'status',
                label: 'Status',
                canSearch: false,
                canFilter: true,
                filterType: 'multi_select' as const,
                filterOptions: [],
            },
        ];

        expect(
            getActiveFilterCount(
                { name: 'Ada', status: ['active', 'inactive'], ignored: 'x' },
                { name: 'search term' },
                columns,
            ),
        ).toBe(4);
        expect(getActiveFilterCount({}, {}, columns)).toBe(0);
    });
});
