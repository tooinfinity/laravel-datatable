import React from 'react';
import { DataTable } from '@tooinfinity/laravel-datatable-react';

const data = {
    data: [],
    meta: { current_page: 1, per_page: 10, from: null, to: null, total: 0, last_page: 1 },
    query: { page: 1, per_page: 10, search: '', sort: [], searches: [], filters: [] },
    columns: [],
    config: { debounce: 300, per_page_options: [10] },
};

globalThis.dataTable = React.createElement(DataTable, {
    data,
    onQueryChange: (query) => {
        globalThis.query = query;
    },
});
