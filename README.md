## table-kit

English | [简体中文](./README.zh-CN.md)

A shared table toolkit for React 19 and TypeScript projects. It combines headless logic and types, accessible React primitives with semantic styles, and four capability presets (`basic`, `lookup`, `action`, and `workbench`) so tables can be composed consistently across products.

[Live demo](https://xuchaoxin1375.github.io/table-kit/) · [Recipes](recipes/README.md) · [Design architecture](docs/design/architecture.md) · [Changelog](CHANGELOG.md)

[![Workbench table preview: display options, condition filters, independent scroll viewport, and sticky footer](https://xuchaoxin1375.github.io/table-kit/showcase/demo-workbench.png)](https://xuchaoxin1375.github.io/table-kit/)

### Packages

`table-kit` is a private pnpm workspace that publishes three independent npm packages. They are released together at the same version, but each package has its own manifest, exports, README, and LICENSE. `table-kit-ui` and `table-kit-presets` pin the matching `table-kit-core` version, so keep all three versions aligned when installing `table-kit-core` directly.

| Package | Role | Dependencies |
| --- | --- | --- |
| [`table-kit-core`](packages/table-core/README.md) | Pure TypeScript logic and types: selection, bulk mode, pagination, column geometry, preference migrations, filter models, toolbar tiers, popover positioning, scrollbar geometry, capability types | None |
| [`table-kit-ui`](packages/table-ui/README.md) | Controlled React components and CSS custom-property styles: table primitives, column resizing, footer pagination, bulk bar, selection scope, filters, popovers, context menu, display options, card view | `table-kit-core`; peer dependencies `react@^19`, `react-dom@^19` |
| [`table-kit-presets`](packages/table-presets/README.md) | Capability definitions and inheritance resolution for the `basic`, `lookup`, `action`, and `workbench` tiers | `table-kit-core` |

`apps/workbench` is the runnable demo host, and `recipes` contains copyable page templates. Neither is published to npm.

### Requirements

- React 19 and React DOM 19 for `table-kit-ui`.
- A bundler that supports package `exports`, plus TypeScript `moduleResolution: "bundler"` or `"nodeNext"`.
- ESM only.
- Repository development uses Node.js 24.x and pnpm 12.x.

### Installation

Install all three packages when you need UI primitives, presets, and direct imports from the core package:

```bash
pnpm add table-kit-core table-kit-ui table-kit-presets react@19 react-dom@19
```

Or with npm:

```bash
npm install table-kit-core table-kit-ui table-kit-presets react@19 react-dom@19
```

Install only what you need:

- Core logic only: `pnpm add table-kit-core`
- UI primitives only: `pnpm add table-kit-ui react@19 react-dom@19`
- Presets only: `pnpm add table-kit-presets`

`table-kit-core` is installed transitively with `table-kit-ui` and `table-kit-presets`, but under pnpm's strict dependency layout you must add it as a direct dependency if your code imports it directly.

### Quick start

```tsx
import { useState } from "react";
import { resolveTablePreset } from "table-kit-presets";
import { TableFooter, TablePagination } from "table-kit-ui";
import "table-kit-ui/styles.css";

export function PagedFooter() {
  const [page, setPage] = useState(1);
  const preset = resolveTablePreset("action");

  return (
    <TableFooter
      summary={`Preset: ${preset.id} · Page ${page} of 5`}
      pagination={
        <TablePagination
          page={page}
          totalPages={5}
          label="Rows"
          onPageChange={setPage}
        />
      }
      sticky={false}
    />
  );
}
```

See the [`table-kit-ui` README](packages/table-ui/README.md) for a page-size example, styling options, and component patterns.

### What's included

- **Headless core**: selection scopes, bulk mode, column geometry, pagination, filter models, toolbar tiering, popover positioning, scrollbar geometry, and viewport scroll routing.
- **Accessible UI primitives**: controlled components, slots, callbacks, keyboard and pointer interactions, semantic CSS tokens, and behavior tests for critical flows.
- **Four capability presets**: `basic`, `lookup`, `action`, and `workbench` define capability sets. Pages compose `table-kit-ui` primitives or copy a recipe; there is no monolithic component.
- **Subpath exports**: import from `table-kit-ui` or its `table`, `overlays`, `filters`, `ui`, and `hooks` subpaths. Load styles from `table-kit-ui/styles.css`.
- **Theming and glass surfaces**:
  - Default tokens use zero-specificity `:where(:root)` selectors, dark tokens use `:where(:root[data-theme="dark"])`, and hosts can override `--c-*` and `--glass-*` variables.
  - Set `data-table-kit-glass="off"` on the root to force solid surfaces. Reduced transparency, high contrast, and browsers without `backdrop-filter` fall back automatically.
- **Icons**: ships with a static icon set and supports replacing it through `IconProvider`.
- **Scrollbars and viewport behavior**:
  - Basic, lookup, and action tiers use lightweight horizontal proxy scrollbars in the footer; the workbench tier uses an independent viewport with horizontal and vertical scrollbars.
  - In the independent viewport, wheel and touch scrolling first moves the page until `.table-scroll` reaches the sticky top offset (`--topbar-h`).
  - It then scrolls inside the table and chains to the page when the table reaches the top or bottom.
- **Responsive footer and pagination**:
  - `TableFooter` and `TablePagination` collapse into a single row at 640px and below.
  - Page-size choices and page jump open in a bottom sheet with an anchored page-size menu and validated custom input.
- **Selection, row actions, and overlays**:
  - On-demand or reserved selection columns; `useRowActionBubble` coordinates hover, focus, touch, and context-menu access.
  - Content-sized anchored popovers, display panel, and controlled overlays share glass and focus-management behavior.

### Documentation and examples

- [Live demo: four table tiers](https://xuchaoxin1375.github.io/table-kit/) — interactive `basic`, `lookup`, `action`, and `workbench` examples.
- The workbench demo includes an effect configuration panel for the scroll viewport, glass surfaces, scrollbar tracks, and selection column behavior.
- [Four-tier recipes](recipes/README.md) — copyable page templates and host contracts.
- [Design architecture](docs/design/architecture.md) and [ADR-0001](docs/adr/0001-package-layers-and-distribution.md) — layering, distribution, and design rationale.
- Package READMEs: [`table-kit-core`](packages/table-core/README.md), [`table-kit-ui`](packages/table-ui/README.md), and [`table-kit-presets`](packages/table-presets/README.md).
- [Changelog](CHANGELOG.md).

The design notes and recipes linked above are currently maintained in Chinese.

### Repository development

These commands are for working inside this repository. To use the published npm packages, see [Installation](#installation).

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

Run the full verification with `pnpm verify`, and build the three npm tarballs with `pnpm pack:packages`.

Start the demo host:

```bash
pnpm --filter table-kit-workbench dev
```

### Packaging and release

- `pnpm pack:packages` creates `dist-packages/*.tgz`. Consumers can vendor these tarballs and resolve inter-package dependencies through pnpm workspace `overrides` without a registry.
- Pushing a `v*` tag triggers `.github/workflows/publish.yml`, which publishes the three packages in dependency order with npm Trusted Publishing (GitHub Actions OIDC) and provenance.
- Configure a Trusted Publisher for each package in npm the first time.
- Version history is in [CHANGELOG.md](CHANGELOG.md).
- License: [MIT](LICENSE).
