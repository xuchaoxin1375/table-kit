export type TableCapability =
  | "sorting"
  | "columnResize"
  | "pagination"
  | "stickyFooter"
  | "tableStates"
  | "horizontalScroll"
  | "search"
  | "columnFilter"
  | "selection"
  | "bulkMode"
  | "bulkSelectionScope"
  | "rowActions"
  | "export"
  | "toolbarTiers"
  | "viewMode"
  | "cardDisplayMode"
  | "cardDetailPanel"
  | "rowContextMenu"
  | "proxyScrollbar"
  | "displayPanel"
  | "columnOrder"
  | "conditionFilter"
  | "dualFilter"
  | "filterExportMenu"
  | "filterGroupTabs"
  | "overlayScrollbars";

export type TablePresetId = "basic" | "lookup" | "action" | "workbench";

export type TableAcceptanceId =
  | "sorting-controls"
  | "column-resize"
  | "sticky-footer"
  | "states"
  | "filter-single-source"
  | "filter-chips-counts"
  | "selection-scope"
  | "bulk-mode-checkboxes"
  | "bulk-dock-adaptive"
  | "toolbar-overflow"
  | "card-view-parity"
  | "display-panel"
  | "column-order-drag"
  | "filter-dual-entry"
  | "overlay-scrollbars";

export interface TablePresetDefinition {
  readonly id: TablePresetId;
  readonly extends: TablePresetId | null;
  readonly capabilities: readonly TableCapability[];
  readonly acceptance: readonly TableAcceptanceId[];
}

export interface ResolvedTablePreset {
  readonly id: TablePresetId;
  readonly chain: readonly TablePresetId[];
  readonly capabilities: readonly TableCapability[];
  readonly acceptance: readonly TableAcceptanceId[];
}
