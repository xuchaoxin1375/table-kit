import { describe, expect, it } from "vitest";
import {
  TABLE_PRESETS,
  TABLE_PRESET_IDS,
  hasTableCapability,
  listTablePresetIds,
  resolveTablePreset,
} from "../src/index.js";

describe("TABLE_PRESETS", () => {
  it("defines all four presets with matching ids", () => {
    expect(listTablePresetIds()).toEqual(["basic", "lookup", "action", "workbench"]);
    for (const id of TABLE_PRESET_IDS) {
      expect(TABLE_PRESETS[id].id).toBe(id);
    }
  });

  it("resolves inheritance chains from base to leaf", () => {
    expect(resolveTablePreset("basic")).toMatchObject({
      id: "basic",
      chain: ["basic"],
      capabilities: [
        "sorting",
        "columnResize",
        "pagination",
        "stickyFooter",
        "tableStates",
        "horizontalScroll",
        "proxyScrollbar",
      ],
    });
    expect(resolveTablePreset("action").chain).toEqual(["basic", "lookup", "action"]);
    expect(resolveTablePreset("workbench").chain).toEqual([
      "basic",
      "lookup",
      "action",
      "workbench",
    ]);
  });

  it("merges capabilities without duplicates", () => {
    const workbench = resolveTablePreset("workbench");
    expect(new Set(workbench.capabilities).size).toBe(workbench.capabilities.length);
    expect(workbench.capabilities).toContain("sorting");
    expect(workbench.capabilities).toContain("bulkMode");
    expect(workbench.capabilities).toContain("displayPanel");
    expect(workbench.capabilities).toContain("overlayScrollbars");
    expect(hasTableCapability("basic", "selection")).toBe(false);
    expect(hasTableCapability("basic", "proxyScrollbar")).toBe(true);
    expect(hasTableCapability("lookup", "proxyScrollbar")).toBe(true);
    expect(hasTableCapability("lookup", "columnFilter")).toBe(true);
    expect(hasTableCapability("action", "bulkSelectionScope")).toBe(true);
    expect(hasTableCapability("workbench", "dualFilter")).toBe(true);
  });

  it("rejects inheritance cycles", () => {
    expect(() =>
      resolveTablePreset("basic", {
        ...TABLE_PRESETS,
        basic: { ...TABLE_PRESETS.basic, extends: "lookup" },
        lookup: { ...TABLE_PRESETS.lookup, extends: "basic" },
      }),
    ).toThrow(/cycle/);
  });
});
