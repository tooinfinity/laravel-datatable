# @tooinfinity/laravel-datatable-react

Server-driven DataTable UI for React 19, Laravel and TanStack Table v9.

## Installation

Install the package and its required peers:

```bash
npm install @tooinfinity/laravel-datatable-react@^1.0.0 react react-dom @tanstack/react-table@^9.0.0
npm install -D @types/react
```

`@inertiajs/react` is optional. The package installs its shadcn component runtime dependencies automatically; consumers do not need to install Radix, Axios, another HTTP client, a shadcn registry, app-private component paths, or a consumer-provided `cn` utility.

The npm package ships the ESM bundle and TypeScript declarations. Its reusable shadcn-style primitives are bundled and exported from the package root, including `Button`, `Input`, `Checkbox`, `Select`, `DropdownMenu`, `Table`, `Badge`, `Separator`, and `Skeleton`.

## Transport-neutral usage

Laravel returns the response contract. React consumers own subsequent requests and pass the accepted response back as `data`:

```tsx
import { DataTable, type DataTableResponse, type DataTableState } from '@tooinfinity/laravel-datatable-react';

type User = { id: number; name: string; email: string };

export function UsersTable({
    users,
    onQueryChange,
    isLoading,
}: {
    users: DataTableResponse<User>;
    onQueryChange: (query: DataTableState) => void;
    isLoading: boolean;
}) {
    return <DataTable<User> data={users} onQueryChange={onQueryChange} isLoading={isLoading} />;
}
```

`onQueryChange` receives the next page, page size, global search, sort, column searches, and filters. It does not perform a request. Server response metadata remains authoritative, while visibility, selection, and temporary UI state remain client-side. `enableRowSelection` selects loaded rows only; selected actions receive rows from the current response page, not records on other server pages.

For existing Inertia applications, omitting `onQueryChange` retains the Inertia visit behavior. Inertia is loaded only when that integration is used. `dataPropName`, `url`, `queryKey`, and `visitOptions` remain available for that path.

## Peer dependencies

| Package | Version | Required |
|---------|---------|----------|
| `react` | `^19.0.0` | Yes |
| `react-dom` | `^19.0.0` | Yes |
| `@tanstack/react-table` | `^9.0.0` | Yes |
| `@inertiajs/react` | `^3.0.0` | No, optional Inertia integration |
| `@types/react` | `^19.0.0` | TypeScript development |

Radix UI primitives, `class-variance-authority`, and Lucide icons are package dependencies and install automatically. The class-merging utility is bundled with the component code.

## Tailwind CSS 4 and themes

Register the installed package in your application stylesheet so Tailwind detects the bundled component classes. Paths are relative to the stylesheet:

```css
@import "tailwindcss";
@source "../../node_modules/@tooinfinity/laravel-datatable-react";
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
}

:root {
  --background: #ffffff;
  --foreground: #171717;
  --card: #ffffff;
  --card-foreground: #171717;
  --popover: #ffffff;
  --popover-foreground: #171717;
  --primary: #171717;
  --primary-foreground: #fafafa;
  --secondary: #f5f5f5;
  --secondary-foreground: #171717;
  --muted: #f5f5f5;
  --muted-foreground: #737373;
  --accent: #f5f5f5;
  --accent-foreground: #171717;
  --destructive: #dc2626;
  --border: #e5e5e5;
  --input: #e5e5e5;
  --ring: #737373;
}

.dark {
  --background: #171717;
  --foreground: #fafafa;
  --card: #1f1f1f;
  --card-foreground: #fafafa;
  --popover: #1f1f1f;
  --popover-foreground: #fafafa;
  --primary: #fafafa;
  --primary-foreground: #171717;
  --secondary: #2a2a2a;
  --secondary-foreground: #fafafa;
  --muted: #2a2a2a;
  --muted-foreground: #a3a3a3;
  --accent: #333333;
  --accent-foreground: #fafafa;
  --destructive: #ef4444;
  --border: #404040;
  --input: #404040;
  --ring: #a3a3a3;
}
```

The `dark` class can be applied to the document root by the consuming app. Adjust semantic variables to match the host design system.

## License

MIT.
