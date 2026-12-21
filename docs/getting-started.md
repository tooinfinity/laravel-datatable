---
title: Getting started
---

## Backend (Laravel)

```bash
composer require tooinfinity/laravel-datatable
```

Publish the configuration file:

```bash
php artisan vendor:publish --tag="laravel-datatable-config"
```

## Frontend (React + Inertia)

The frontend adapter supports two independent installation models. Choose npm for package-managed components, or the shadcn registry to receive editable source files.

### npm package

Install the maintained package with its application-level peer dependencies:

```bash
npm install @tooinfinity/laravel-datatable-react react react-dom @inertiajs/react @tanstack/react-table
npm install --save-dev @types/react
```

Import the component and public types from the package root:

```tsx
import { DataTable, type DataTableResponse } from '@tooinfinity/laravel-datatable-react';
```

Supported peer versions are React/React DOM 19, Inertia React 3, and TanStack Table 9. The package ships ESM JavaScript and TypeScript declarations; it currently exposes only the package-root entry point. Its UI primitives are real shadcn-derived implementations bundled inside the package, so npm consumers do not need a shadcn setup, a private workspace package, or separately installed shadcn/Radix primitives. Components are package-managed and receive updates through npm releases.

The components use Tailwind utility classes. With Tailwind CSS v4, register the installed package as a source in your application stylesheet so the component classes are picked up by your Tailwind build. For `resources/css/app.css`, the path is relative to that stylesheet (adjust it if your stylesheet is elsewhere):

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

### shadcn registry

The registry copies editable component source files into your application (for Laravel projects, files are placed under `resources/js/components/`). To use the short command, add this registry namespace to your shadcn `components.json`:

```json
{
  "registries": {
    "@laravel-datatable": "https://raw.githubusercontent.com/tooinfinity/laravel-datatable/main/public/r/{name}.json"
  }
}
```

Then install the item:

```bash
npx shadcn@latest add @laravel-datatable/data-table
```

The configured URL follows the repository's default branch. For a reproducible version-pinned install, use the release tag's registry JSON URL directly instead (replace `v0.2.1` with the desired tag):

```bash
npx shadcn@latest add https://raw.githubusercontent.com/tooinfinity/laravel-datatable/v0.2.1/public/r/data-table.json
```

For local development, the generated artifact can also be installed from a checkout:

```bash
npx shadcn@latest add ./path/to/laravel-datatable/public/r/data-table.json
```

Registry installation requires a React + Inertia application and an initialized shadcn project with a valid `components.json`. It copies source into your project; you own and may customize those files independently. The CLI installs the registry's TanStack Table and Inertia dependencies and its declared shadcn primitives.

The registry item includes:

- `resources/js/components/data-table/index.ts`
- `resources/js/components/data-table/data-table.tsx`
- `resources/js/components/data-table/data-table-toolbar.tsx`
- `resources/js/components/data-table/data-table-pagination.tsx`
- `resources/js/components/data-table/data-table-column-header.tsx`
- `resources/js/components/data-table/data-table-column-visibility.tsx`
- `resources/js/components/data-table/data-table-empty.tsx`
- `resources/js/components/data-table/use-data-table.ts`
- `resources/js/components/data-table/types.ts`
- `resources/js/components/data-table/table-features.ts`
- `resources/js/components/data-table/cell-formatters.ts`
- `resources/js/components/ui/table.tsx`

Required shadcn primitives (automatically installed for the registry method):
- `button`
- `input`
- `dropdown-menu`
- `select`
- `checkbox`
- `table`
- `skeleton`

Registry npm dependencies (automatically installed for the registry method):
- `@tanstack/react-table@^9.0.0` (TanStack Table v9)
- `@inertiajs/react`

### Registry component ownership

The registry installs the official upstream shadcn/ui primitives into your application. Consumers own and may customize those installed component source files independently.

The registry declares the following upstream shadcn/ui components as dependencies, which the shadcn CLI installs automatically (for Laravel projects, under `resources/js/components/ui/`):

- `button`
- `input`
- `select`
- `checkbox`
- `dropdown-menu`
- `table`
- `skeleton`

These primitives are the single source of truth for UI design across the registry distribution. They are installed as official shadcn/ui components (New York style) and are not package-maintained compatibility shims. The DataTable registry components import them through the standard application UI path (`@/components/ui/...`), so they resolve to the components you installed and own.

