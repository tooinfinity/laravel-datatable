import { describe, it, expect, beforeEach } from 'vitest';
import {
    DEFAULT_QUERY_KEYS,
    getPendingEndpointDataProps,
    isDataTableQueryKey,
    isUnkeyedDataTableQueryKey,
    mergeEndpointQuery,
    mergeKeyedEndpointQuery,
    mergePendingEndpointQueries,
    pendingEndpointQueries,
    seedEndpointQuery,
    unkeyedQueryKey,
    type QueryKeys,
} from './endpoint-query-merge';

function keyedKeys(queryKey: string): QueryKeys {
    return {
        page: `${queryKey}[page]`,
        per_page: `${queryKey}[per_page]`,
        search: `${queryKey}[search]`,
        searches: `${queryKey}[searches]`,
        sort: `${queryKey}[sort]`,
        filters: `${queryKey}[filters]`,
    };
}

beforeEach(() => {
    pendingEndpointQueries.clear();
});

describe('unkeyedQueryKey', () => {
    it('strips the queryKey wrapper and surrounding brackets', () => {
        expect(unkeyedQueryKey('tbl[page]', 'tbl')).toBe('page');
        expect(unkeyedQueryKey('tbl[sort]', 'tbl')).toBe('sort');
    });
});

describe('isDataTableQueryKey', () => {
    it('matches flat DataTable keys without a queryKey', () => {
        expect(isDataTableQueryKey('page', DEFAULT_QUERY_KEYS)).toBe(true);
        expect(isDataTableQueryKey('per_page', DEFAULT_QUERY_KEYS)).toBe(true);
        expect(isDataTableQueryKey('search', DEFAULT_QUERY_KEYS)).toBe(true);
        expect(isDataTableQueryKey('sort', DEFAULT_QUERY_KEYS)).toBe(true);
        expect(isDataTableQueryKey('searches[city]', DEFAULT_QUERY_KEYS)).toBe(true);
        expect(isDataTableQueryKey('filters[status]', DEFAULT_QUERY_KEYS)).toBe(true);
        expect(isDataTableQueryKey('other', DEFAULT_QUERY_KEYS)).toBe(false);
    });

    it('matches namespaced keys with a queryKey', () => {
        const keys = keyedKeys('tbl');
        expect(isDataTableQueryKey('tbl[page]', keys, 'tbl')).toBe(true);
        expect(isDataTableQueryKey('tbl[searches][city]', keys, 'tbl')).toBe(true);
        expect(isDataTableQueryKey('page', keys, 'tbl')).toBe(false);
        expect(isDataTableQueryKey('other', keys, 'tbl')).toBe(false);
    });
});

describe('isUnkeyedDataTableQueryKey', () => {
    it('returns false without a queryKey', () => {
        expect(isUnkeyedDataTableQueryKey('page', DEFAULT_QUERY_KEYS)).toBe(false);
    });

    it('matches the unkeyed form of each DataTable key', () => {
        const keys = keyedKeys('tbl');
        expect(isUnkeyedDataTableQueryKey('page', keys, 'tbl')).toBe(true);
        expect(isUnkeyedDataTableQueryKey('per_page', keys, 'tbl')).toBe(true);
        expect(isUnkeyedDataTableQueryKey('search', keys, 'tbl')).toBe(true);
        expect(isUnkeyedDataTableQueryKey('sort', keys, 'tbl')).toBe(true);
        expect(isUnkeyedDataTableQueryKey('searches[city]', keys, 'tbl')).toBe(true);
        expect(isUnkeyedDataTableQueryKey('filters[status]', keys, 'tbl')).toBe(true);
        expect(isUnkeyedDataTableQueryKey('tbl[page]', keys, 'tbl')).toBe(false);
        expect(isUnkeyedDataTableQueryKey('other', keys, 'tbl')).toBe(false);
    });
});

describe('mergePendingEndpointQueries', () => {
    const endpoint = 'http://localhost/table';

    it('returns a copy of current params when nothing is pending', () => {
        const current = new URLSearchParams('page=1&sort=name');
        const merged = mergePendingEndpointQueries(current, endpoint, false);

        expect(merged.toString()).toBe('page=1&sort=name');
        expect(merged).not.toBe(current);
    });

    it('merges a keyed table pending query, replacing its prefixed keys', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map([
                ['posts', { query: new URLSearchParams('posts[page]=2&posts[search]=hello'), dataPropName: 'data' }],
            ]),
            unkeyed: null,
        });

        const current = new URLSearchParams('posts[page]=1&other=keep');
        const merged = mergePendingEndpointQueries(current, endpoint, false);

        expect(merged.get('posts[page]')).toBe('2');
        expect(merged.get('posts[search]')).toBe('hello');
        expect(merged.get('other')).toBe('keep');
    });

    it('does not merge the unkeyed snapshot when includeUnkeyed is false', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map(),
            unkeyed: { query: new URLSearchParams('page=9'), keys: DEFAULT_QUERY_KEYS, dataPropName: 'data' },
        });

        const current = new URLSearchParams('page=1');
        const merged = mergePendingEndpointQueries(current, endpoint, false);

        expect(merged.get('page')).toBe('1');
    });

    it('merges the unkeyed snapshot and strips current datatable keys when includeUnkeyed is true', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map(),
            unkeyed: { query: new URLSearchParams('page=3&search=world'), keys: DEFAULT_QUERY_KEYS, dataPropName: 'data' },
        });

        const current = new URLSearchParams('page=1&per_page=10&search=hi');
        const merged = mergePendingEndpointQueries(current, endpoint, true);

        expect(merged.get('page')).toBe('3');
        expect(merged.get('search')).toBe('world');
        expect(merged.has('per_page')).toBe(false);
    });

    it('merges multiple pending keyed tables for the same endpoint', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map([
                ['posts', { query: new URLSearchParams('posts[page]=2'), dataPropName: 'data' }],
                ['comments', { query: new URLSearchParams('comments[per_page]=50'), dataPropName: 'data' }],
            ]),
            unkeyed: null,
        });

        const current = new URLSearchParams('posts[page]=1&comments[per_page]=10&sort=name');
        const merged = mergePendingEndpointQueries(current, endpoint, false);

        expect(merged.get('posts[page]')).toBe('2');
        expect(merged.get('comments[per_page]')).toBe('50');
        expect(merged.get('sort')).toBe('name');
    });

    it('replaces duplicate keys so the pending write wins', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map([
                ['posts', { query: new URLSearchParams('posts[page]=2'), dataPropName: 'data' }],
            ]),
            unkeyed: null,
        });

        const current = new URLSearchParams('posts[page]=1&posts[page]=1');
        const merged = mergePendingEndpointQueries(current, endpoint, false);

        expect(merged.getAll('posts[page]')).toEqual(['2']);
    });
});

describe('mergeKeyedEndpointQuery', () => {
    it('keeps browser values for keys already present and overlays configured keys', () => {
        const keys = keyedKeys('tbl');
        const current = new URLSearchParams('tbl[page]=2&other=keep');
        const configured = new URLSearchParams('tbl[page]=1&tbl[per_page]=15&other=replace&unkeyed=skip');

        const merged = mergeKeyedEndpointQuery(current, configured, keys, 'tbl');

        expect(merged.get('tbl[page]')).toBe('2');
        expect(merged.get('tbl[per_page]')).toBe('15');
        expect(merged.get('other')).toBe('replace');
        expect(merged.get('unkeyed')).toBe('skip');
    });
});

describe('seedEndpointQuery', () => {
    it('seeds missing DataTable-owned keys from the query', () => {
        const params = new URLSearchParams();
        const query = {
            page: 3,
            per_page: 25,
            search: 'hi',
            sort: [{ column: 'name', direction: 'asc' }],
            searches: [{ column: 'city', value: 'ny' }],
            filters: [{ column: 'status', value: 'active' }],
        };

        const seeded = seedEndpointQuery(params, query, DEFAULT_QUERY_KEYS);

        expect(seeded.get('page')).toBe('3');
        expect(seeded.get('per_page')).toBe('25');
        expect(seeded.get('search')).toBe('hi');
        expect(seeded.get('sort')).toBe('name');
        expect(seeded.get('searches[city]')).toBe('ny');
        expect(seeded.get('filters[status]')).toBe('active');
    });

    it('does not override values already present on the endpoint URL', () => {
        const params = new URLSearchParams('page=5&per_page=100');
        const query = {
            page: 3,
            per_page: 25,
            search: 'hi',
            sort: [],
            searches: [],
            filters: [],
        };

        const seeded = seedEndpointQuery(params, query, DEFAULT_QUERY_KEYS);

        expect(seeded.get('page')).toBe('5');
        expect(seeded.get('per_page')).toBe('100');
        expect(seeded.get('search')).toBe('hi');
    });

    it('appends array filter members when none are present yet', () => {
        const params = new URLSearchParams();
        const query = {
            page: 1,
            per_page: 25,
            search: '',
            sort: [],
            searches: [],
            filters: [{ column: 'tags', value: ['a', 'b'] }],
        };

        const seeded = seedEndpointQuery(params, query, DEFAULT_QUERY_KEYS);

        expect(seeded.getAll('filters[tags][]')).toEqual(['a', 'b']);
    });

    it('preserves an existing array filter entirely instead of appending', () => {
        const params = new URLSearchParams('filters[tags][]=existing');
        const query = {
            page: 1,
            per_page: 25,
            search: '',
            sort: [],
            searches: [],
            filters: [{ column: 'tags', value: ['a', 'b'] }],
        };

        const seeded = seedEndpointQuery(params, query, DEFAULT_QUERY_KEYS);

        expect(seeded.getAll('filters[tags][]')).toEqual(['existing']);
    });

    it('seeds an object-valued range filter as JSON when nothing is present yet', () => {
        const params = new URLSearchParams();
        const query = {
            page: 1,
            per_page: 25,
            search: '',
            sort: [],
            searches: [],
            filters: [{ column: 'created_at', value: { from: '2026-01-01', to: '2026-01-31' } }],
        };

        const seeded = seedEndpointQuery(params, query, DEFAULT_QUERY_KEYS);

        expect(seeded.get('filters[created_at]')).toBe(
            JSON.stringify({ from: '2026-01-01', to: '2026-01-31' })
        );
    });

    it('preserves an existing bracket-encoded range entirely instead of overriding it with seeded JSON', () => {
        const params = new URLSearchParams('filters[created_at][from]=2026-02-01');
        const query = {
            page: 1,
            per_page: 25,
            search: '',
            sort: [],
            searches: [],
            filters: [{ column: 'created_at', value: { from: '2026-01-01', to: '2026-01-31' } }],
        };

        const seeded = seedEndpointQuery(params, query, DEFAULT_QUERY_KEYS);

        expect(seeded.get('filters[created_at][from]')).toBe('2026-02-01');
        expect(seeded.has('filters[created_at]')).toBe(false);
    });
});

describe('getPendingEndpointDataProps', () => {
    const endpoint = 'http://localhost/table';

    it('returns an empty array when nothing is pending', () => {
        expect(getPendingEndpointDataProps(endpoint)).toEqual([]);
    });

    it('returns the unkeyed data prop name when pending', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map(),
            unkeyed: { query: new URLSearchParams(), keys: DEFAULT_QUERY_KEYS, dataPropName: 'data' },
        });
        expect(getPendingEndpointDataProps(endpoint)).toEqual(['data']);
    });

    it('returns keyed table data prop names', () => {
        pendingEndpointQueries.set(endpoint, {
            revision: 1,
            tables: new Map([
                ['posts', { query: new URLSearchParams(), dataPropName: 'posts' }],
                ['comments', { query: new URLSearchParams(), dataPropName: 'comments' }],
            ]),
            unkeyed: null,
        });
        expect(getPendingEndpointDataProps(endpoint)).toEqual(['posts', 'comments']);
    });
});

describe('mergeEndpointQuery', () => {
    it('retains datatable keys and overlays configured non-datatable keys', () => {
        const keys = DEFAULT_QUERY_KEYS;
        const current = new URLSearchParams('page=1&other=keep');
        const retained = new URLSearchParams('page=2&search=retained');
        const configured = new URLSearchParams('per_page=15&other=replace');

        const merged = mergeEndpointQuery(current, retained, configured, keys);

        expect(merged.get('page')).toBe('2');
        expect(merged.get('search')).toBe('retained');
        expect(merged.get('other')).toBe('replace');
        expect(merged.has('per_page')).toBe(false);
    });
});
