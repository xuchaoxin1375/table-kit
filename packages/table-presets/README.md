## table-kit-presets

English | [简体中文](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-presets/README.zh-CN.md)

Capability definitions and inheritance resolution for table-kit's four table tiers: `basic`, `lookup`, `action`, and `workbench`. The tiers share the same implementation and differ only by capability switches; there is no single all-in-one table component.

### Installation

```bash
pnpm add table-kit-presets
```

Available with `npm install table-kit-presets` as well. ESM only. This package is released in lockstep with `table-kit-core` and `table-kit-ui`; keep versions aligned when installing `table-kit-core` directly.

### Presets

| Preset | Extends | Adds |
| --- | --- | --- |
| `basic` | — | `sorting`, `columnResize`, `pagination`, `stickyFooter`, `tableStates`, `horizontalScroll`, `proxyScrollbar` |
| `lookup` | `basic` | `search`, `columnFilter` |
| `action` | `lookup` | `selection`, `bulkMode`, `bulkSelectionScope`, `rowActions`, `export`, `toolbarTiers`, `viewMode`, `cardDisplayMode`, `cardDetailPanel`, `rowContextMenu` |
| `workbench` | `action` | `displayPanel`, `columnOrder`, `conditionFilter`, `dualFilter`, `filterExportMenu`, `filterGroupTabs`, `overlayScrollbars` |

Starting with `basic`, the footer includes the lightweight horizontal proxy scrollbar (`proxyScrollbar`). The `workbench` tier adds an independent scroll viewport with persistent horizontal and vertical scrollbars (`overlayScrollbars`).

### Usage

```ts
import { hasTableCapability, resolveTablePreset } from "table-kit-presets";

const preset = resolveTablePreset("action");
console.log(preset.chain); // ["basic", "lookup", "action"]

if (hasTableCapability("action", "bulkMode")) {
  // Enable bulk mode.
}
```

Presets describe default capabilities only. Pages still compose primitives from [`table-kit-ui`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.md) or copy the templates in [`recipes/`](https://github.com/xuchaoxin1375/table-kit/blob/main/recipes/README.md). The four interactive tiers are available in the [live demo](https://xuchaoxin1375.github.io/table-kit/).

### API reference

Full types and declarations are in `dist/index.d.ts`; the main exports are `TABLE_PRESET_IDS`, `TABLE_PRESETS`, `resolveTablePreset`, `hasTableCapability`, and `listTablePresetIds`.

### Related packages

- [`table-kit-core`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-core/README.md) — pure TypeScript logic and types
- [`table-kit-ui`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.md) — React 19 components, overlays, filters, hooks, and styles

### License

[MIT](./LICENSE)
