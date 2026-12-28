import type { DataTableQuery } from './types';

/**
 * Effective query-string key names. Defaults match the PHP defaults when the
 * backend does not send `config.query_keys` (older versions).
 */
export interface QueryKeys {
    page: string;
    per_page: string;
    search: string;
    searches: string;
    sort: string;
    filters: string;
}

export const DEFAULT_QUERY_KEYS: QueryKeys = {
    page: 'page',
    per_page: 'per_page',
    search: 'search',
    searches: 'searches',
    sort: 'sort',
    filters: 'filters',
};

/**
 * Seeds DataTable-owned query parameters from the initial server state into the
 * endpoint query, preserving any parameters already configured on the endpoint
 * URL itself. Empty values are skipped so they do not pollute the URL.
 */
export function isDataTableQueryKey(key: string, keys: QueryKeys, queryKey?: string): boolean {
    if (queryKey !== undefined) {
        return key.startsWith(`${queryKey}[`);
    }

    return (
        key === keys.page ||
        key === keys.per_page ||
        key === keys.search ||
        key === keys.sort ||
        key.startsWith(`${keys.searches}[`) ||
        key.startsWith(`${keys.filters}[`)
    );
}

interface PendingEndpointQuery {
    revision: number;
    tables: Map<string, { query: URLSearchParams; dataPropName: string }>;
    unkeyed: { query: URLSearchParams; keys: QueryKeys; dataPropName: string } | null;
}

export const pendingEndpointQueries = new Map<string, PendingEndpointQuery>();
let pendingEndpointQueryRevision = 0;

export function nextPendingEndpointQueryRevision(): number {
    return ++pendingEndpointQueryRevision;
}

export function mergePendingEndpointQueries(
    current: URLSearchParams,
    endpoint: string,
    includeUnkeyed: boolean
): URLSearchParams {
    const pending = pendingEndpointQueries.get(endpoint);
    const merged = new URLSearchParams(current);

    // A keyed table may replace an unkeyed table's in-flight visit, so carry
    // its complete flat namespace (including explicitly cleared keys). An
    // unkeyed table must not merge its own pending snapshot into its next visit.
    if (includeUnkeyed && pending?.unkeyed) {
        Array.from(merged.keys())
            .filter((key) => isDataTableQueryKey(key, pending.unkeyed!.keys))
            .forEach((key) => merged.delete(key));
        pending.unkeyed.query.forEach((value, key) => merged.append(key, value));
    }

    pending?.tables.forEach(({ query }, queryKey) => {
        const prefix = `${queryKey}[`;
        Array.from(merged.keys())
            .filter((key) => key.startsWith(prefix))
            .forEach((key) => merged.delete(key));
        query.forEach((value, key) => merged.append(key, value));
    });

    return merged;
}

export function getPendingEndpointDataProps(endpoint: string): string[] {
    const pending = pendingEndpointQueries.get(endpoint);
    if (!pending) {
        return [];
    }

    return [
        ...(pending.unkeyed ? [pending.unkeyed.dataPropName] : []),
        ...Array.from(pending.tables.values(), ({ dataPropName }) => dataPropName),
    ];
}

export function mergeEndpointQuery(
    current: URLSearchParams,
    retained: URLSearchParams,
    configured: URLSearchParams,
    keys: QueryKeys,
    queryKey?: string
): URLSearchParams {
    const merged = new URLSearchParams(current);

    new Set(configured.keys()).forEach((key) => {
        if (isDataTableQueryKey(key, keys, queryKey)) {
            return;
        }

        merged.delete(key);
        configured.getAll(key).forEach((value) => merged.append(key, value));
    });

    Array.from(merged.keys())
        .filter((key) => isDataTableQueryKey(key, keys, queryKey))
        .forEach((key) => merged.delete(key));

    retained.forEach((value, key) => {
        if (isDataTableQueryKey(key, keys, queryKey)) {
            merged.append(key, value);
        }
    });

    return merged;
}

export function unkeyedQueryKey(key: string, queryKey: string): string {
    return key.slice(queryKey.length + 1, -1);
}

export function isUnkeyedDataTableQueryKey(key: string, keys: QueryKeys, queryKey?: string): boolean {
    if (queryKey === undefined) {
        return false;
    }

    const page = unkeyedQueryKey(keys.page, queryKey);
    const perPage = unkeyedQueryKey(keys.per_page, queryKey);
    const search = unkeyedQueryKey(keys.search, queryKey);
    const searches = unkeyedQueryKey(keys.searches, queryKey);
    const sort = unkeyedQueryKey(keys.sort, queryKey);
    const filters = unkeyedQueryKey(keys.filters, queryKey);

    return (
        key === page ||
        key === perPage ||
        key === search ||
        key === sort ||
        key.startsWith(`${searches}[`) ||
        key.startsWith(`${filters}[`)
    );
}

export function mergeKeyedEndpointQuery(
    current: URLSearchParams,
    configured: URLSearchParams,
    keys: QueryKeys,
    queryKey: string
): URLSearchParams {
    const merged = new URLSearchParams(current);

    new Set(configured.keys()).forEach((key) => {
        if (isUnkeyedDataTableQueryKey(key, keys, queryKey)) {
            return;
        }

        if (isDataTableQueryKey(key, keys, queryKey)) {
            if (!merged.has(key)) {
                configured.getAll(key).forEach((value) => merged.append(key, value));
            }
            return;
        }

        merged.delete(key);
        configured.getAll(key).forEach((value) => merged.append(key, value));
    });

    return merged;
}

export function seedEndpointQuery(
    params: URLSearchParams,
    query: DataTableQuery,
    keys: QueryKeys,
    queryKey?: string
): URLSearchParams {
    Array.from(params.keys())
        .filter((key) => isUnkeyedDataTableQueryKey(key, keys, queryKey))
        .forEach((key) => params.delete(key));
    const setIfMissing = (key: string, value: string | undefined) => {
        if (value !== '' && value !== null && value !== undefined && !params.has(key)) {
            params.set(key, value);
        }
    };

    setIfMissing(keys.page, String(query.page));
    setIfMissing(keys.per_page, String(query.per_page));
    setIfMissing(keys.search, query.search);

    const sortString = query.sort
        .map((s) => (s.direction === 'desc' ? `-${s.column}` : s.column))
        .join(',');
    setIfMissing(keys.sort, sortString || undefined);

    query.searches.forEach((s) => {
        setIfMissing(`${keys.searches}[${s.column}]`, s.value);
    });

    query.filters.forEach((f) => {
        const key = `${keys.filters}[${f.column}]`;
        if (Array.isArray(f.value)) {
            // Preserve an existing endpoint filter entirely; otherwise append
            // every selected value so an initial/recovery visit does not
            // silently drop array members already present on the URL.
            if (!params.has(`${key}[]`)) {
                f.value.forEach((v) => params.append(`${key}[]`, String(v)));
            }
        } else if (typeof f.value === 'object' && f.value !== null) {
            // Range values (e.g. { from, to } for date-range filters) are
            // serialized as JSON so the backend can decode them. Preserve an
            // existing endpoint range entirely, including a bracket-encoded
            // range with only one bound, rather than overriding it with the
            // seeded scalar JSON value.
            const hasBracketEncodedRange = Array.from(params.keys()).some((existingKey) =>
                existingKey.startsWith(`${key}[`)
            );
            if (!hasBracketEncodedRange) {
                setIfMissing(key, JSON.stringify(f.value));
            }
        } else if (f.value !== '' && f.value !== null && f.value !== undefined) {
            setIfMissing(key, String(f.value as string));
        }
    });

    return params;
}
