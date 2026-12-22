---
title: React frontend
---

The React adapter supports two installation styles: an npm package managed by your application, or editable source installed from the shadcn registry. See [Getting started](./getting-started.html) for setup instructions.

## Render a table

For the npm package:

```tsx
import { DataTable, type DataTableResponse } from '@tooinfinity/laravel-datatable-react';
```

For the shadcn registry, import the copied source from your app:

```tsx
import { DataTable, type DataTableResponse } from '@/components/data-table';
```

Pass the response returned by the Laravel [backend builder](./backend.html):

```tsx
type User = {
    id: number;
    name: string;
    email: string;
};

export default function UsersPage({ users }: { users: DataTableResponse<User> }) {
    return <DataTable data={users} dataPropName="users" />;
}
```

`dataPropName` should match the Inertia page prop so partial reloads request the correct table data. It defaults to `data`.

## Customize columns and rows

Use `cells` for custom cell rendering, `actions` for a trailing row actions cell, and `columns` to override TanStack column definitions:

```tsx
<DataTable
    data={users}
    dataPropName="users"
    cells={{
        name: ({ getValue }) => <strong>{String(getValue())}</strong>,
    }}
    actions={({ row }) => <Link href={`/users/${row.id}/edit`}>Edit</Link>}
    columns={[{ id: 'email', header: 'Email address' }]}
/>
```

The server remains authoritative for sorting, searching, and filtering: client column overrides can disable a server capability, but cannot enable one the backend did not declare.

Other display props:

- `toolbar`: extra content beside the search field.
- `empty`: content to show when there are no rows.
- `skeletonRows`: number of loading rows (default: `5`).
- `rowKey`: callback returning a stable string ID for a row.
- `onRowClick`: callback invoked when a row is clicked.

## Selection

Enable selection with `enableRowSelection` and observe changes with `onRowSelectionChange`:

```tsx
<DataTable
    data={users}
    dataPropName="users"
    enableRowSelection
    onRowSelectionChange={(selection) => setSelection(selection)}
    rowKey={(user) => String(user.id)}
/>
```

Rows with a stable `id` use it automatically. Provide `rowKey` when rows have no stable `id`, or when you need to choose a different row identifier. Stable IDs let selection persist across server-side pages and data updates.

## Row selection and bulk actions

Use `enableRowSelection` to enable selection, and `onRowSelectionChange` to observe it. Selection persists across server-side pages for stable row ids. Pass `bulkActions` to show a bulk action bar when rows are selected:

```tsx
import { DataTable, type DataTableBulkAction } from '@tooinfinity/laravel-datatable-react';

const bulkActions: DataTableBulkAction<User>[] = [
    {
        label: 'Delete selected',
        variant: 'destructive',
        onAction: (selected) => {
            // handle deletion client side or trigger your own endpoint
        },
    },
];

export default function UsersPage({ users }: { users: DataTableResponse<User> }) {
    return (
        <DataTable
            data={users}
            dataPropName="users"
            enableRowSelection
            rowKey={(user) => String(user.id)}
            bulkActions={bulkActions}
        />
    );
}
```

For a select-all column and per-row checkboxes, use `useDataTable` directly with `buildSelectionColumn()`:

```tsx
import { useDataTable, buildSelectionColumn } from '@tooinfinity/laravel-datatable-react';

const { table, setRowSelection } = useDataTable<User>({
    data: users,
    enableRowSelection: true,
});

const columns = [
    buildSelectionColumn({ table, onRowSelectionChange: setRowSelection }),
    // ... your remaining column definitions
];
```

`buildSelectionColumn` returns a TanStack column definition that is excluded from sorting, filtering, and the column visibility menu.

No backend bulk-operation endpoints are introduced; bulk actions are handled client side through `onAction`.

## Toolbar menus

The toolbar includes a **Sort** menu (add, remove, and clear multi-column sorting rules) and a **Filters** menu (add, edit, and remove per-column filters, with a clear-all action). Both translate to the existing Laravel request contracts (`sort` and `filters`). Column headers also expose a column menu (sort + visibility) for sortable columns, and the toolbar retains the standalone column visibility dropdown.

## UI states

The table renders:

- a **loading** state with skeleton rows while a visit is in flight (`aria-busy` on the table),
- an **empty** state when there are no rows (customizable with the `empty` prop),
- an **error** state when a visit fails validation or errors out (customizable with `onError`).

## Standalone components

The following components are exported from the package root for composition or standalone use:

- `DataTableToolbar`, `DataTablePagination`, `DataTableColumnHeader`, `DataTableEmpty`
- `DataTableSortMenu`, `DataTableFilterMenu`, `DataTableColumnMenu`
- `DataTableLoading`, `DataTableError`, `DataTableActionBar`
- `buildSelectionColumn`, `DataTableSelectionHeader`, `DataTableSelectionCell`

Use them when you need finer-grained control than the `DataTable` shell provides.

## Visits and errors

By default, visits use the current page URL. Set `url` to use a same-origin path or URL instead. `queryKey` gives each table on the page an independent URL query namespace; use the same key in the backend builder.

`visitOptions` is forwarded to Inertia and supports options such as `replace`, `preserveScroll`, `preserveState`, `only`, `except`, `headers`, and visit lifecycle callbacks. Use `onError` to handle validation errors. HTTP and network failures can be handled with `visitOptions.onHttpException` and `visitOptions.onNetworkError`.

```tsx
<DataTable
    data={users}
    dataPropName="users"
    url="/users"
    queryKey="users"
    onError={(errors) => toast.error(Object.values(errors)[0])}
    visitOptions={{ preserveScroll: true }}
/>
```

## Types

The npm package exports `DataTable`, `useDataTable`, `DataTableProps`, `DataTableOptions`, `DataTableResponse`, and related column, visit, and selection types from its package root. The shadcn registry includes a barrel file at `@/components/data-table` for the corresponding source exports.
