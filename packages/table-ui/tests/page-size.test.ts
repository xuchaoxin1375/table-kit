import { describe, expect, it } from "vitest";
import {
  collectPageSizeChoices,
  getCustomPageSizeError,
  parseCustomPageSize,
  resolvePageSizeRange,
} from "../src/table/page-size.js";

describe("custom page size helpers", () => {
  it("normalizes the custom range and ignores invalid bounds", () => {
    expect(resolvePageSizeRange()).toEqual({ min: 1 });
    expect(resolvePageSizeRange(0, 200.9)).toEqual({ min: 1, max: 200 });
    expect(resolvePageSizeRange(10, 5)).toEqual({ min: 10 });
    expect(resolvePageSizeRange(Number.NaN, Number.POSITIVE_INFINITY)).toEqual({ min: 1 });
  });

  it("keeps host option order, removes duplicates, and appends a custom current value", () => {
    expect(collectPageSizeChoices([5, 10, 5, 20, 0], 15)).toEqual([5, 10, 20, 15]);
    expect(collectPageSizeChoices([5, 10, 20], 10)).toEqual([5, 10, 20]);
  });

  it("accepts only whole numbers inside the configured range", () => {
    const range = resolvePageSizeRange(1, 100);
    expect(parseCustomPageSize("15", range)).toBe(15);
    expect(parseCustomPageSize(" 50 ", range)).toBe(50);
    expect(parseCustomPageSize("0", range)).toBeNull();
    expect(parseCustomPageSize("-3", range)).toBeNull();
    expect(parseCustomPageSize("2.5", range)).toBeNull();
    expect(parseCustomPageSize("abc", range)).toBeNull();
    expect(parseCustomPageSize("101", range)).toBeNull();
    expect(parseCustomPageSize("", range)).toBeNull();
  });

  it("describes the allowed range in inline errors", () => {
    expect(getCustomPageSizeError({ min: 1, max: 100 })).toBe(
      "请输入 1–100 之间的整数条数。",
    );
    expect(getCustomPageSizeError({ min: 10 })).toBe("请输入不少于 10 的整数条数。");
    expect(getCustomPageSizeError({ min: 1 })).toBe("请输入大于等于 1 的整数条数。");
  });
});
