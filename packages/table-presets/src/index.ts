import type {
  ResolvedTablePreset,
  TableAcceptanceId,
  TableCapability,
  TablePresetDefinition,
  TablePresetId,
} from "@table-kit/core";

export const TABLE_PRESET_IDS = ["basic", "lookup", "action", "workbench"] as const satisfies readonly TablePresetId[];

export const TABLE_PRESETS: Readonly<Record<TablePresetId, TablePresetDefinition>> = {
  basic: {
    id: "basic",
    extends: null,
    capabilities: [
      "sorting",
      "columnResize",
      "pagination",
      "stickyFooter",
      "tableStates",
      "horizontalScroll",
    ],
    acceptance: ["sorting-controls", "column-resize", "sticky-footer", "states"],
  },
  lookup: {
    id: "lookup",
    extends: "basic",
    capabilities: ["search", "columnFilter"],
    acceptance: ["filter-single-source", "filter-chips-counts"],
  },
  action: {
    id: "action",
    extends: "lookup",
    capabilities: [
      "selection",
      "bulkMode",
      "bulkSelectionScope",
      "rowActions",
      "export",
      "toolbarTiers",
      "viewMode",
      "cardDisplayMode",
      "cardDetailPanel",
      "rowContextMenu",
      "proxyScrollbar",
    ],
    acceptance: [
      "selection-scope",
      "bulk-mode-checkboxes",
      "bulk-dock-adaptive",
      "toolbar-overflow",
      "card-view-parity",
    ],
  },
  workbench: {
    id: "workbench",
    extends: "action",
    capabilities: [
      "displayPanel",
      "columnOrder",
      "conditionFilter",
      "dualFilter",
      "filterExportMenu",
      "filterGroupTabs",
      "overlayScrollbars",
    ],
    acceptance: [
      "display-panel",
      "column-order-drag",
      "filter-dual-entry",
      "overlay-scrollbars",
    ],
  },
};

function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}

export function resolveTablePreset(
  id: TablePresetId,
  presets: Readonly<Record<TablePresetId, TablePresetDefinition>> = TABLE_PRESETS,
): ResolvedTablePreset {
  const chain: TablePresetId[] = [];
  let current: TablePresetId | null = id;
  const seen = new Set<TablePresetId>();
  while (current) {
    if (seen.has(current)) {
      throw new Error(`Table preset inheritance cycle detected at "${current}".`);
    }
    seen.add(current);
    const definition: TablePresetDefinition | undefined = presets[current];
    if (!definition) {
      throw new Error(`Unknown table preset "${current}".`);
    }
    chain.push(current);
    current = definition.extends;
  }
  chain.reverse();
  const capabilities: TableCapability[] = [];
  const acceptance: TableAcceptanceId[] = [];
  for (const presetId of chain) {
    const definition = presets[presetId];
    capabilities.push(...definition.capabilities);
    acceptance.push(...definition.acceptance);
  }
  return {
    id,
    chain,
    capabilities: unique(capabilities),
    acceptance: unique(acceptance),
  };
}

export function hasTableCapability(
  preset: TablePresetId,
  capability: TableCapability,
): boolean {
  return resolveTablePreset(preset).capabilities.includes(capability);
}

export function listTablePresetIds(): TablePresetId[] {
  return [...TABLE_PRESET_IDS];
}

export type {
  ResolvedTablePreset,
  TableAcceptanceId,
  TableCapability,
  TablePresetDefinition,
  TablePresetId,
} from "@table-kit/core";
