## table-kit-ui

English | [简体中文](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.zh-CN.md)

React 19 and TypeScript table primitives, overlays, filters, and semantic styles for table-kit.

[Live demo: four table tiers](https://xuchaoxin1375.github.io/table-kit/)

### Installation

UI primitives only:

```bash
pnpm add table-kit-ui react@19 react-dom@19
```

Add `table-kit-presets` when you also use the four capability presets (commands use pnpm; use `npm install` with the same package names if preferred):

```bash
pnpm add table-kit-presets
```

`react` and `react-dom` are peer dependencies provided by the host. `table-kit-core` is installed as a dependency; if your code imports it directly, install the matching `table-kit-core` version explicitly. This package is ESM only and requires a bundler that supports package `exports` plus TypeScript `moduleResolution: "bundler"` or `"nodeNext"`.

### Quick start

```tsx
import { BulkActionBar, ResizableColgroup, TableFooter } from "table-kit-ui";
import "table-kit-ui/styles.css";
```

Minimal paginated footer example:

```tsx
import { useState } from "react";
import { TableFooter, TablePagination } from "table-kit-ui";
import "table-kit-ui/styles.css";

export function PagedFooter() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, 100);

  return (
    <TableFooter
      summary={`Rows ${start}–${end} of 100`}
      compactSummary={`${start}–${end} / 100`}
      pageSize={{ value: pageSize, options: [10, 20, 50], onChange: setPageSize }}
      pagination={
        <TablePagination
          page={page}
          totalPages={5}
          label="Table pagination"
          onPageChange={setPage}
        />
      }
      sticky={false}
    />
  );
}
```

Import from the root entry or from `table-kit-ui/table`, `table-kit-ui/overlays`, `table-kit-ui/filters`, `table-kit-ui/ui`, and `table-kit-ui/hooks`.

### Styling and theming

- Stylesheet entry: `table-kit-ui/styles.css`. It includes component styles, the shared glass preset, and fallbacks for browsers without `backdrop-filter`, reduced transparency, and high contrast.
- The shared glass preset applies by default to overlays, context menus, filter export and help menus, and the bulk bar.
- Set `data-table-kit-glass="off"` on `html` or the root container to force solid surfaces and shadows, including popover arrows.
- Default tokens are defined in zero-specificity `:where(:root)` selectors, so hosts can override `--c-*`, `--glass-*`, and other semantic variables in their own styles.
- Dark tokens are provided through `:where(:root[data-theme="dark"])`. Set `data-theme="dark"` on `<html>` to enable them, or map them to your own theme tokens.
- Package styles include a small set of base typography and table class contracts. Import the stylesheet once and do not copy component styles into your app.

### Menus, popovers, and display panel

#### SplitButton

- The trailing arrow opens the menu after about 150ms of hover by default, with arrow rotation and menu enter/exit transitions.
- Hovering the menu keeps it open; leaving the trigger and menu closes it after about 180ms.
- Clicking or using the keyboard pins the menu. Hover opening does not steal focus, and touch devices do not trigger hover.
- Set `hoverOpen={false}` to disable hover opening.

#### Hover-open menus

- `useHoverOpenMenu` exposes trigger and menu `pointerEnter`/`pointerLeave`, `menuFocus`, `promoteHoverToPinned`, `markPinned`, `reset`, and `isHoverOpen`.
- It supports configurable delays and `canOpen`/`canClose` checks.
- Form panels such as filters and display options do not open on hover by default.

#### Portaled dropdowns

- SplitButton menus portal to `body` and use `fixed` positioning from the trigger's viewport coordinates.
- They flip vertically and clamp horizontally within the viewport, with shared glass styling and arrow.
- This avoids clipping by ancestor glass stacking contexts or table layers.

#### AnchoredPopover

- `data-placement` (`below`, `above`, `right`, `left`) controls arrow position, `transform-origin`, and enter offset.
- Side popovers such as `RowActionBubble` expand from the arrow side that points to the trigger.
- `AnchoredPopover` and `useAnchoredPopover` support `widthMode` (default `fixed`; `content` sizes to content) and `minWidth`.
- In `content` mode, the panel uses `fit-content`, grows and shrinks with content, and clamps to the min/max width and viewport bounds.
- Placement is measured from layout width so enter scaling does not affect positioning.
- `BulkActionMenu`, `SelectionScopeMenu`, `ToolbarMoreSheet`, `RowActionBubble`, the `ActionLimitButton` popover, and the `SplitButton` dropdown default to content sizing.
- Bulk action summaries can wrap within the width allowed by their actions.

#### DisplayPanel

- Uses a clamped content width and keeps all three tabs at a stable width.
- Columns are shown as a single list with a visibility switch and visible count; all columns passed in `optionalColumns` can be hidden.
- Columns not listed or marked `required` stay checked and disabled.
- Column order combines sequence numbers and fixed/hidden badges with bordered move buttons; column widths show range and current width.
- The footer has Reset actions on the left and Done on the right.
- Help text opens in a popover from the info button and closes with `Esc`, the close button, or layered outside clicks.

### Selection and row actions

#### On-demand and reserved selection columns

- Use `shouldShowInlineSelection({ mode, batchActive })` to decide whether to render `SelectionReveal` in the first column (`kind="page"` for the header, `kind="row"` for rows).
- Use `shouldShowSelectionColumn({ mode, batchActive })` to render a 44px `.col-check` column in bulk mode.
- `SelectionReveal` does not reserve column width. Shared styles show the checkbox on precise-pointer hover, keyboard focus, or selection.
- Only the current row's or header's first-cell content shifts; other rows and column widths stay unchanged. Animations degrade under `prefers-reduced-motion`.
- Set `data-selection-column={mode}` on `.table-card`.
- `reserved` keeps a permanent 44px column and always shows checkboxes (disabled items stay dimmed); `on-demand` uses inline `SelectionReveal` in the first cell.

#### Row action bubble

- `useRowActionBubble` opens on hover after 150ms, with buffer delays for entering/leaving (180ms) and blur (160ms).
- It handles keyboard focus and Arrow key entry, touch tap, context-menu mutual exclusion, focus return after an action is chosen, and closing when visible rows change.
- It returns `triggerProps`, `bubbleNode`, `isOpen`, and `close`.
- The trigger uses `.row-action-bubble-trigger` to shrink to its content. The bubble anchors to the right edge of the name content rather than the full cell width.
- The bubble reuses `RowActionBubble` and the action item template.

### Footer and pagination

- `TableFooter` combines the summary, page-size control, and `TablePagination`.
- At widths of 640px and below it collapses into a single row: compact summary plus Previous, page indicator, and Next controls.
- `compactSummary` provides the short summary. When omitted, `summary` is truncated with an ellipsis while the full summary remains in the bottom sheet.
- The page indicator and page-size control open a bottom sheet built on `FilterBottomSheet`. The jump input validates page numbers.
- Page size opens an anchored popover inside the sheet. It lists `pageSize.options` presets, marks the current value, follows the trigger width, and clamps to the sheet bounds.
- The page-size popover flips upward when space is tight and scrolls when options overflow.
- A “Custom…” item reveals a numeric input and Apply button; a current value outside the presets is shown as a custom entry.
- `pageSize.allowCustom` (default `true`) toggles custom input. `pageSize.min` (default `1`) and `pageSize.max` (optional) constrain it.
- Invalid values show an inline error and keep focus. `Esc` closes the popover before the sheet; backdrop dismissal and focus return are handled.
- At 641px and above the full footer is restored. `TableFooter` passes summary and page size to `TablePagination` through internal context.
- Custom pagination slots do not trigger the compact layout.

### Icons

The package ships a static `Icon` set by default. Hosts can replace it through `IconProvider`:

```tsx
import { IconProvider } from "table-kit-ui";

<IconProvider renderIcon={({ name, size, className }) => (
  <HostIcon name={name} size={size} className={className} />
)}>
  <App />
</IconProvider>;
```

### Scrollbars and independent viewport

#### TableScrollbar

- Place `TableScrollbar` in the `scrollbar` slot at the top of `TableFooter`.
- It shows and hides based on horizontal overflow in `.table-scroll` and syncs `scrollLeft` in both directions.
- It handles horizontal scrolling only; hide the native horizontal scrollbar on `.table-scroll` in the host to avoid two horizontal scrollbars.
- For example, use `scrollbar-width: none` and `::-webkit-scrollbar { display: none }` on the scroll container.

#### TableOverlayScrollbars

- Use the `.table-card.table-viewport-card` > `.table-scroll-frame` > `.table-scroll` structure with `TableOverlayScrollbars` for a sticky header and persistent horizontal and vertical scrollbars.
- The component provides 16px horizontal and vertical slots, arrow buttons, thumb dragging, and a full-track fade when there is no overflow.
- It mounts the horizontal slot into the card's `TableFooter` `.table-footer-scrollbar` slot, or into a row below the scroll area when there is no footer.
- It writes sticky header and column insets and sets `--table-scroll-max-height` on the card. `.table-viewport-card .table-scroll` hides the native scrollbars.

#### Vertical scroll handoff

- Vertical wheel and touch scrolling in the independent viewport follows a page-first rule.
- Until the top of `.table-scroll` reaches the `--topbar-h` sticky line, the scroll delta goes to the page so the table moves up and reveals more height.
- Once docked, the table scrolls internally; when it reaches the top or bottom, the remaining delta continues to the page.
- Scrolling up first returns the table toward the top and then moves the page back.
- Touch scrolling is handled by the component to preserve inertia (`touch-action: pan-x pinch-zoom`).
- Horizontal touch and wheel scrolling stay native inside the table with `overscroll-behavior-x: contain`.

#### Shared behavior

- Both components support `showTrack?: boolean` (default `true`). With `showTrack={false}`, the track background, border, and end arrows are hidden while the thumb remains.
- `TableScrollbar` keeps its native thumb and layout height. `TableOverlayScrollbars` keeps the 16px slot and drag/click interaction to avoid layout shifts.
- The two modes are mutually exclusive; do not mount `TableScrollbar` and `TableOverlayScrollbars` together. Card view should not render table scrollbar slots.
- Scrollbar slots and arrows use `tabIndex={-1}`. Keyboard scrolling remains on the focusable `.table-scroll` element with `tabIndex={0}` and an accessible name.

```tsx
<div className="table-card table-viewport-card">
  <div className="table-scroll-frame">
    <section ref={scrollRef} className="table-scroll" tabIndex={0} aria-label="Items, horizontally scrollable">
      <table className="data-table">...</table>
    </section>
    <TableOverlayScrollbars
      targetRef={scrollRef}
      horizontalLabel="Scroll items horizontally"
      verticalLabel="Scroll items vertically"
      showTrack={false}
    />
  </div>
  <TableFooter footerRef={footerRef} summary={summary} pagination={pagination} />
</div>
```

### Main exports

| Category | Exports |
| --- | --- |
| Table | `ResizableColgroup`, `FillerHeaderCell`, `FillerBodyCell`, `ColumnResizer`, `TableFooter`, `TablePagination`, `TableScrollbar`, `TableOverlayScrollbars`, `SelectionReveal` |
| Bulk and view | `BulkActionBar`, `BulkActionTrigger`, `SelectionScopeMenu`, `ViewModeToggle`, `CardDisplayModeToggle`, `CardListOptions`, `CardDetailPanel` |
| Overlays and filters | `AnchoredPopover`, `Dialog`, `FilterBottomSheet`, `FilterConditionsPanel`, `FilterConditionChips`, `ColumnFilterPopover`, `FilterGroupTabsPanel`, `ToolbarMoreSheet`, `RowContextMenu`, `RowActionBubble`, `DisplayPanel` |
| Hooks and utilities | `useTablePreferences`, `useBulkMode`, `useColumnAutoFit`, `useColumnOrderDrag`, `useHoverOpenMenu`, `useRowActionBubble`, `useToolbarTier`, `useViewMode`, `useCardDisplayMode`, `useStickyFooterHeight` |

Components accept controlled props, slots, and callbacks only; data fetching, URL state, permissions, export backends, and domain fields stay in the host. Full props, types, and defaults are defined in `dist/**/*.d.ts`. See [four-tier recipes](https://github.com/xuchaoxin1375/table-kit/blob/main/recipes/README.md) and [design architecture](https://github.com/xuchaoxin1375/table-kit/blob/main/docs/design/architecture.md) for page-level composition and interaction contracts (currently maintained in Chinese).

### Related packages

- [`table-kit-core`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-core/README.md) — pure TypeScript logic and types
- [`table-kit-presets`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-presets/README.md) — capability presets for the four table tiers

### License

[MIT](./LICENSE)
