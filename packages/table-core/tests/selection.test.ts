import { describe, expect, it } from "vitest";
import {
  invertSelectionIds,
  partitionSelection,
  removeSelectionIds,
  retainSelectionIds,
} from "../src/selection.js";

describe("invertSelectionIds", () => {
  it("selects all page ids when nothing is selected", () => {
    expect([...invertSelectionIds(new Set<string>(), ["a", "b", "c"])]).toEqual(["a", "b", "c"]);
  });

  it("inverts only page ids and keeps selections from other pages", () => {
    expect([...invertSelectionIds(new Set(["a", "off-page"]), ["a", "b", "c"])]).toEqual([
      "off-page",
      "b",
      "c",
    ]);
  });

  it("removes the current page when fully selected while preserving off-page selections", () => {
    expect([...invertSelectionIds(new Set(["a", "b", "off-page"]), ["a", "b"])]).toEqual([
      "off-page",
    ]);
  });

  it("returns an empty selection when all selected items are on the current page", () => {
    expect([...invertSelectionIds(new Set(["a", "b"]), ["a", "b"])]).toEqual([]);
  });

  it("does not mutate the input set and leaves selections unchanged for an empty page", () => {
    const selected = new Set(["off-page"]);
    const next = invertSelectionIds(selected, []);
    expect([...next]).toEqual(["off-page"]);
    expect(next).not.toBe(selected);
  });
});

describe("selection reconciliation and scope partition", () => {
  it("retains only existing ids and removes invalid ids without mutating input", () => {
    const selected = new Set(["a", "missing", "b"]);
    expect([...retainSelectionIds(selected, new Set(["a", "b"]))]).toEqual(["a", "b"]);
    expect([...removeSelectionIds(selected, new Set(["missing"]))]).toEqual(["a", "b"]);
    expect([...selected]).toEqual(["a", "missing", "b"]);
  });

  it("partitions selected ids into scope order and outside selections", () => {
    const selected = new Set(["b", "outside", "a"]);
    expect(partitionSelection(selected, ["a", "b", "c"])).toEqual({
      inScope: ["a", "b"],
      outside: ["outside"],
    });
  });
});
