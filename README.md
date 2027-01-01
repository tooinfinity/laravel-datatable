# Laravel DataTable

[![Tests](https://github.com/tooinfinity/laravel-datatable/actions/workflows/tests.yml/badge.svg)](https://github.com/tooinfinity/laravel-datatable/actions/workflows/tests.yml)
[![Latest Version](https://img.shields.io/packagist/v/tooinfinity/laravel-datatable.svg?style=flat-square)](https://packagist.org/packages/tooinfinity/laravel-datatable)
[![Downloads](https://img.shields.io/packagist/dt/tooinfinity/laravel-datatable.svg?style=flat-square)](https://packagist.org/packages/tooinfinity/laravel-datatable)
[![License](https://img.shields.io/packagist/l/tooinfinity/laravel-datatable.svg?style=flat-square)](LICENSE.md)

Server-side data tables for Laravel and Inertia, with React components for searchable, sortable, and filterable data.

## Installation

### Backend

Install the Laravel package:

```bash
composer require tooinfinity/laravel-datatable
```

Publish the configuration file:

```bash
php artisan vendor:publish --tag="laravel-datatable-config"
```

### Frontend

Choose one of the following installation methods.

#### Option 1: npm

Install the React adapter and its peer dependencies (installing the compatible release range):

```bash
npm install @tooinfinity/laravel-datatable-react@^1.0.0 react react-dom @tanstack/react-table@^9.0.0
npm install -D @types/react
```

`@inertiajs/react` is optional and only needed for the built-in Inertia visit integration. The npm package bundles its reusable UI components; consumers do not need to copy component files or configure a registry.

The `@tooinfinity/laravel-datatable-react` package follows semantic versioning; the command installs the compatible `1.x` release range.

Import the component and types:

```tsx
import {
    DataTable,
    type DataTableResponse,
} from '@tooinfinity/laravel-datatable-react';
```

With Tailwind CSS 4, register the package in your application stylesheet. For `resources/css/app.css`, the source path is relative to that stylesheet:

```css
@source "../../node_modules/@tooinfinity/laravel-datatable-react";
```

The components use semantic color tokens. See the [React package guide](packages/react/README.md#tailwind-css-4-and-themes) for the full Tailwind CSS 4 source registration and light/dark token setup.

#### Compatibility

| Laravel | PHP | Status |
|---------|-----|--------|
| 12.x | 8.3+ | ✅ Supported |
| 13.x | 8.3+ | ✅ Supported |

See [docs/compatibility.md](docs/compatibility.md) for full details.

#### Option 2: shadcn registry

Add the registry to your `components.json`:

```json
{
    "registries": {
        "@laravel-datatable": "https://raw.githubusercontent.com/tooinfinity/laravel-datatable/main/public/r/{name}.json"
    }
}
```

Install the component:

```bash
npx shadcn@latest add @laravel-datatable/data-table
```

This installs editable component source files into your application. You own the installed files and can customize them as needed.

For reproducible installations, use the registry JSON from a specific release tag instead of `main`. For a 1.0.0 release, use `v1.0.0`:

```bash
npx shadcn@latest add https://raw.githubusercontent.com/tooinfinity/laravel-datatable/v1.0.0/public/r/data-table.json
```

The configured URL follows the repository's default branch. For a reproducible version-pinned install, use the release tag's registry JSON URL directly instead (replace `v0.2.1` with the desired tag, such as `v1.0.0` for the 1.0.0 release):

## Usage

### Backend

Build a DataTable from an Eloquent query:

```php
use App\Models\User;
use TooInfinity\LaravelDataTable\Column;
use TooInfinity\LaravelDataTable\DataTable;

public function index()
{
    $users = DataTable::query(User::query())
        ->columns([
            Column::make('name')
                ->label('Name')
                ->searchable()
                ->sortable(),

            Column::make('email')
                ->label('Email')
                ->searchable()
                ->sortable(),

            Column::make('created_at')
                ->label('Created')
                ->sortable(),
        ])
        ->responseKey('id')
        ->defaultSort('created_at', 'desc')
        ->handle();

    return inertia('Users/Index', [
        'users' => $users,
    ]);
}
```

### Frontend

Pass the response to the React DataTable component:

For the npm installation:

```tsx
import {
    DataTable,
    type DataTableResponse,
} from '@tooinfinity/laravel-datatable-react';
```

For the shadcn registry installation:

```tsx
import {
    DataTable,
    type DataTableResponse,
} from '@/components/data-table';
```

Use either import in your page:

```tsx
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

The component can emit query changes with `onQueryChange`, leaving all fetching to the consumer. Existing Inertia applications can omit that callback to use the optional Inertia integration; in that case `dataPropName` should match the page prop so partial reloads refresh the table.

## Documentation

**[Read the documentation](https://tooinfinity.github.io/laravel-datatable/)** for detailed installation options, backend and frontend usage, configuration, and the response contract.

- [Changelog](https://github.com/tooinfinity/laravel-datatable/releases)
- [Compatibility](docs/compatibility.md)
- [Contributing](https://github.com/tooinfinity/laravel-datatable/blob/main/.github/CONTRIBUTING.md)
- [Security policy](https://github.com/tooinfinity/laravel-datatable/blob/main/.github/SECURITY.md)

## npm release publishing

The `Publish npm package` GitHub Actions workflow uses npm trusted publishing (GitHub Actions OIDC). A published GitHub Release opts into publishing by including both markers in its release notes:

```html
<!-- npm-publish: true -->
<!-- npm-version: 1.0.0 -->
```

`npm-version` must match `packages/react/package.json`. Releases without the opt-in marker do not publish. To test without a release, run `Publish npm package` with **Run workflow**; this performs the package and registry checks and `npm publish --dry-run` only.

Before enabling publishing, configure the npm trusted publisher for this repository and `publish-npm.yml`, and protect the GitHub `npm` environment with required reviewer approval. See the [release workflow](.github/workflows/publish-npm.yml) for details.

## License

Laravel DataTable is open-source software licensed under the [MIT license](LICENSE.md).
