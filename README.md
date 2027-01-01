<p align="center">
  <a href="https://github.com/falihinlabs/ui">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/ui-dark.svg">
      <img alt="Falihin Labs/ui" src="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/ui-light.svg" width="160">
    </picture>
  </a>
</p>

<p align="center">
  Accessible React components styled with Tailwind CSS v4 and built on Radix UI.
</p>

<p align="center">
  <a href="https://ui.falihinlabs.com"><b>Documentation and live examples</b></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@falihinlabs/ui"><img alt="npm version" src="https://img.shields.io/npm/v/@falihinlabs/ui?style=flat-square&logo=npm&logoColor=CB3837&color=15171C"></a>
  <a href="https://github.com/falihinlabs/ui/actions/workflows/ci.yml"><img alt="CI status" src="https://img.shields.io/github/actions/workflow/status/falihinlabs/ui/ci.yml?branch=main&style=flat-square&label=CI"></a>
  <a href="https://github.com/falihinlabs/ui/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-15171C?style=flat-square"></a>
</p>

<p align="center">
  <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/components-dark.png">
      <img alt="A form, charts, badges, an alert and a data table built with the library" src="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/components-light.png" width="100%">
    </picture>
</p>

## Features

- **Accessible.** Overlays, menus and form controls use Radix UI primitives with keyboard and screen reader support.
- **Themeable.** Colors are CSS variables exposed as Tailwind utilities, with light and dark modes included.
- **Data-ready.** Tables with search, filters, sorting, CSV export and pagination, in the browser or on your server.
- **Typed.** Written in TypeScript, with types for every component.
- **Localized.** Built-in texts are available in English and Indonesian.

## Requirements

- React 19
- Tailwind CSS v4
- A bundler that can transpile TypeScript from `node_modules`, such as Next.js

## Installation

```bash
npm install @falihinlabs/ui
```

The package ships TypeScript source. In Next.js, add it to `transpilePackages`:

```ts
// next.config.ts
export default { transpilePackages: ["@falihinlabs/ui"] };
```

Import the theme in your global stylesheet. Keep this order, and adjust the `@source` path so that it is relative to the stylesheet:

```css
@import "tailwindcss";
@import "@falihinlabs/ui/theme.css";
@source "../../node_modules/@falihinlabs/ui/src";
```

## Usage

```tsx
import { Button, Input, Label } from "@falihinlabs/ui";

export function SignIn() {
  return (
    <form className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" required />
      </div>
      <Button type="submit">Sign in</Button>
    </form>
  );
}
```

### Confirmation dialog

`Toast`, `Tooltip` and `useAlertDialog` need their provider near the root of the app: `ToastProvider`, `TooltipProvider` and `AlertDialogProvider`.

```tsx
const { confirm } = useAlertDialog();

if (await confirm({ title: "Delete this item?", tone: "danger" })) {
  await remove();
}
```

### Data table

Client-side search, filters, sorting, column visibility, CSV export and pagination.

```tsx
import { DataTable, DataTableActions, type DataTableColumn } from "@falihinlabs/ui";

type User = { id: string; name: string; role: string };

const columns: DataTableColumn<User>[] = [
  { id: "name", header: "Name", value: (user) => user.name },
  { id: "role", header: "Role", value: (user) => user.role },
  { id: "actions", header: "", hideable: false, cell: (user) => <DataTableActions name={user.name} editHref={`/users/${user.id}`} onDelete={() => remove(user.id)} /> },
];

<DataTable
  title="Users"
  columns={columns}
  rows={users}
  getRowId={(user) => user.id}
  filters={[{ id: "role", label: "Role", value: (user) => user.role, options: [{ value: "admin", label: "Admin" }, { value: "user", label: "User" }] }]}
  exportFileName="users"
/>
```

Columns without `value` cannot be sorted, searched or exported.

### Server-side data table

The same table with rows loaded page by page. Search, filters and sorting are handled by your endpoint.

```tsx
<ServerDataTable
  url="/api/users"
  title="Users"
  columns={columns}
  getRowId={(user) => user.id}
  filters={[{ id: "role", label: "Role", options: [{ value: "admin", label: "Admin", tone: "brand" }] }]}
  onAdd={() => router.push("/users/new")}
/>
```

- The endpoint receives `page`, `pageSize`, `search`, `sort`, `order`, `lang` and one comma-separated `filter.<id>` per active filter.
- It must return `{ rows, total, page, options }`.
- Pass extra query parameters with `params`, and increase `reloadKey` to load the data again.

### Code

`Code` shows a file with its language, its colors and a copy button. The language comes from `file` or `lang`. The colors need no other package, and you can change them with the `--code-*` variables.

```tsx
<Code file="scan.sh" code={"nmap -p- 192.0.2.10"} />
```

To use another highlighter, pass its result as `children`. `highlightCode(code, language)` returns the colored parts if you want to draw them yourself.

### Long pages

`TableOfContents` marks the heading that is being read. `PageLinks` gives every page its own address, and takes the link of your router.

```tsx
import Link from "next/link";

<TableOfContents items={[{ id: "install", text: "Install" }, { id: "usage", text: "Usage" }]} />
<PageLinks page={3} pages={12} href="/blog?page={page}" linkAs={Link} />
```

<p align="center">
  <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/code-dark.png">
      <img alt="Code blocks in three languages, numbered pages, a table of contents and form fields" src="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/code-light.png" width="100%">
    </picture>
</p>

## Components

| Category | Components |
|---|---|
| General | Alert, Avatar, Badge, Button, Card, Code, List, Marquee, Progress, ProgressCircle, Skeleton, StatCard |
| Forms | Checkbox, Combobox, DatePicker, DateRangePicker, FileUpload, Input, Label, MultiCombobox, NumberInput, PasswordInput, RadioGroup, SaveButton, Select, Switch, Textarea |
| Overlays | AlertDialog, Command, Dialog, DropdownMenu, Popover, Toast, Tooltip |
| Layout | Accordion, Breadcrumb, Carousel, PageLinks, TableOfContents, Tabs |
| Data | DataTable, DataTableActions, Diagram, SearchFilterBar, ServerDataTable, Table |
| Charts | BarChart, DonutChart, LineChart, Sparkline, TrendChart |
| Utilities | `cn`, `highlightCode`, `languageOf`, `matchesQuery`, `sortItems`, `visibleOptions` |

Every component has a page with examples and its props on [ui.falihinlabs.com](https://ui.falihinlabs.com).

## Theming

`theme.css` defines the color tokens and component animations.

- Tokens are available as Tailwind utilities, such as `bg-bg`, `text-fg-muted`, `border-line` and `bg-brand-600`: `brand-50` to `brand-900`, `success`, `warning`, `danger`, `info`, `bg`, `bg-subtle`, `bg-muted`, `fg`, `fg-muted`, `fg-faint`, `line`, `accent` and `accent-hover`.
- The colors of `Code` are `--code-comment`, `--code-string`, `--code-name`, `--code-key`, `--code-keyword` and `--code-number`.
- Dark mode is active when `<html>` has the `dark` class.
- To use your own brand color, override `--color-brand-*` after importing the theme.

## Localization

English is the default. Set another language with `LocaleProvider`:

```tsx
<LocaleProvider locale="id">{children}</LocaleProvider>
```

Table texts can also be replaced one by one with the `labels` prop.

## Versioning

This project follows [Semantic Versioning](https://semver.org). Until 1.0.0, a minor release can contain breaking changes. See the [releases](https://github.com/falihinlabs/ui/releases) for what changed.

## Contributing

Bug reports and pull requests are welcome. Read the [contributing guide](https://github.com/falihinlabs/ui/blob/main/CONTRIBUTING.md) before you start.

## Security

Please report vulnerabilities privately, as described in the [security policy](https://github.com/falihinlabs/ui/blob/main/SECURITY.md).

## License

Released under the [MIT License](https://github.com/falihinlabs/ui/blob/main/LICENSE).

The Falihin Labs name and logos are not covered by the MIT License.

<p align="center">
  <a href="https://github.com/falihinlabs">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/falihin-labs-dark.svg">
      <img alt="Falihin Labs" src="https://raw.githubusercontent.com/falihinlabs/ui/main/.github/assets/falihin-labs-light.svg" width="180">
    </picture>
  </a>
  <br>
  <sub>Copyright © 2026 Falihin Labs</sub>
</p>
