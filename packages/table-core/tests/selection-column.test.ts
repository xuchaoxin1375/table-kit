import { describe, expect, it } from "vitest";
import {
  shouldShowInlineSelection,
  shouldShowSelectionColumn,
} from "../src/selection-column.js";

describe("shouldShowSelectionColumn", () => {
  it("keeps the reserved selection column rendered outside batch mode", () => {
    expect(shouldShowSelectionColumn({ mode: "reserved", batchActive: false })).toBe(true);
    expect(shouldShowSelectionColumn({ mode: "reserved", batchActive: true })).toBe(true);
  });

  it("renders the on-demand selection column only while batch mode is active", () => {
    expect(shouldShowSelectionColumn({ mode: "on-demand", batchActive: false })).toBe(false);
    expect(shouldShowSelectionColumn({ mode: "on-demand", batchActive: true })).toBe(true);
  });
});

describe("shouldShowInlineSelection", () => {
  it("enables the inline reveal only for on-demand mode outside batch mode", () => {
    expect(shouldShowInlineSelection({ mode: "on-demand", batchActive: false })).toBe(true);
    expect(shouldShowInlineSelection({ mode: "on-demand", batchActive: true })).toBe(false);
    expect(shouldShowInlineSelection({ mode: "reserved", batchActive: false })).toBe(false);
    expect(shouldShowInlineSelection({ mode: "reserved", batchActive: true })).toBe(false);
  });
});
