# @tooinfinity/laravel-datatable-react

React DataTable adapter for Laravel Inertia applications.

## Installation

Install the package and its peer dependencies:

```bash
npm install @tooinfinity/laravel-datatable-react@^0.1.0 react react-dom @inertiajs/react @tanstack/react-table@^9.3.1 @radix-ui/react-dropdown-menu@^2.3.0
npm install -D @types/react
```

Import the component and types:

```tsx
import {
    DataTable,
    type DataTableResponse,
} from '@tooinfinity/laravel-datatable-react';
```

The package ships ESM JavaScript and TypeScript declarations. It currently exposes only the package-root entry point. Its compatibility shims and shared core contract are included in the build, so consumers do not need a shadcn setup or a private workspace package.

## Peer dependencies

| Package | Version |
|---------|---------|
| `react` | `^19.0.0` |
| `react-dom` | `^19.0.0` |
| `@inertiajs/react` | `^3.0.0` |
| `@tanstack/react-table` | `^9.3.1` |
| `@radix-ui/react-dropdown-menu` | `^2.3.0` |
| `@types/react` | `^19.0.0` (dev) |

## Usage

Pass the DataTable response to the React component:

```tsx
import { DataTable, type DataTableResponse } from '@tooinfinity/laravel-datatable-react';

type User = {
    id: number;
    name: string;
    email: string;
    created_at: string;
};

type Props = {
    users: DataTableResponse<User>;
};

export default function Index({ users }: Props) {
    return <DataTable<User> data={users} dataPropName="users" />;
}
```

The component handles pagination, sorting, searching, and filtering through Inertia visits. `dataPropName` should match the Inertia page prop so partial reloads refresh the table.

## Tailwind CSS 4

With Tailwind CSS 4, register the installed package as a source in your application stylesheet. For `resources/css/app.css`, the path is relative to that stylesheet:

```css
@import "tailwindcss";
@source "../../node_modules/@tooinfinity/laravel-datatable-react";

@theme {
  --color-background: #ffffff;
  --color-foreground: #171717;
  --color-primary: #171717;
  --color-primary-foreground: #fafafa;
  --color-accent: #f5f5f5;
  --color-muted: #f5f5f5;
  --color-muted-foreground: #737373;
  --color-destructive: #dc2626;
}
```

The theme defines the semantic colors used by the components. Adjust these values to match your application. Without the source registration or these color tokens, Tailwind may omit component styles or the semantic color utilities.

## License

MIT.