## table-kit-core

English | [简体中文](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-core/README.zh-CN.md)

Pure TypeScript logic and types for table-kit. It has no React or DOM dependency and runs in browsers, Node.js, and test environments.

### Installation

```bash
pnpm add table-kit-core
```

Available with `npm install table-kit-core` as well. ESM only.

### What's inside

- Selection sets, bulk mode, selection-column visibility policy (`reserved` and `on-demand`), and selection scope summaries
- Pagination and column-width geometry, column preference models, and preference migrations
- Filter condition models, draft conversion, option sorting and filtering, and export helpers
- Toolbar tiering, popover positioning, scrollbar geometry (horizontal proxy, vertical thumb, viewport height budget, and `routeTableViewportScroll`), and card display modes
- Capability types for the four table presets

### Usage

```ts
import { summarizeSelection, tableMinWidth, type ColumnWidthSpec } from "table-kit-core";

const selectedIds = new Set(["row-1"]);
const filteredIds = ["row-1", "row-2"];
const summary = summarizeSelection(selectedIds, filteredIds);

const widthSpec: ColumnWidthSpec = { key: "name", width: 160, min: 120, max: 240 };
const minWidth = tableMinWidth([widthSpec], { name: widthSpec.width }, 120);

console.log(summary.inFilter, minWidth);
```

### API reference

Full API and type declarations are in `dist/*.d.ts`. Design notes, recipes, and examples live in the [`table-kit` repository](https://github.com/xuchaoxin1375/table-kit).

### Related packages

- [`table-kit-ui`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.md) — React 19 components, overlays, filters, hooks, and styles
- [`table-kit-presets`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-presets/README.md) — capability presets for the four table tiers

### License

[MIT](./LICENSE)
