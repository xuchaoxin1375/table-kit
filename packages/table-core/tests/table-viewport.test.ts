import { describe, expect, it } from "vitest";
import {
  TABLE_SCROLL_LANE,
  TABLE_SCROLL_MIN_VIEWPORT_HEIGHT,
  TABLE_SCROLL_VIEWPORT_BOTTOM_GAP,
  computeTableScrollMaxHeight,
  resolveBelowCardHeight,
} from "../src/table-viewport.js";

describe("table viewport height budget", () => {
  it("exposes a 16px scrollbar lane matching the package CSS", () => {
    expect(TABLE_SCROLL_LANE).toBe(16);
  });

  it("subtracts chrome from the viewport height and floors the result", () => {
    expect(
      computeTableScrollMaxHeight({
        viewportHeight: 900,
        topbarHeight: 56,
        footerHeight: 100,
      }),
    ).toBe(900 - 56 - 100 - TABLE_SCROLL_VIEWPORT_BOTTOM_GAP);

    expect(
      computeTableScrollMaxHeight({
        viewportHeight: 900.9,
        topbarHeight: 56.2,
        footerHeight: 99.7,
        belowCardHeight: 40,
        stickyDockHeight: 60,
        bottomGap: 24,
      }),
    ).toBe(Math.floor(900.9 - 56.2 - 99.7 - 40 - 60 - 24));
  });

  it("keeps a minimum viewport height when available space is too small", () => {
    expect(
      computeTableScrollMaxHeight({ viewportHeight: 200, topbarHeight: 56, footerHeight: 100 }),
    ).toBe(TABLE_SCROLL_MIN_VIEWPORT_HEIGHT);
    expect(
      computeTableScrollMaxHeight({ viewportHeight: 900, topbarHeight: 56, footerHeight: 700 }),
    ).toBe(TABLE_SCROLL_MIN_VIEWPORT_HEIGHT);
  });

  it("falls back to the minimum height for non-finite viewport inputs", () => {
    expect(
      computeTableScrollMaxHeight({
        viewportHeight: Number.NaN,
        topbarHeight: 56,
        footerHeight: 100,
      }),
    ).toBe(TABLE_SCROLL_MIN_VIEWPORT_HEIGHT);
    expect(
      computeTableScrollMaxHeight({
        viewportHeight: 900,
        topbarHeight: Number.POSITIVE_INFINITY,
        footerHeight: 100,
      }),
    ).toBe(TABLE_SCROLL_MIN_VIEWPORT_HEIGHT);
  });

  it("clamps invalid optional heights instead of inflating the budget", () => {
    const base = computeTableScrollMaxHeight({
      viewportHeight: 900,
      topbarHeight: 56,
      footerHeight: 100,
    });
    expect(
      computeTableScrollMaxHeight({
        viewportHeight: 900,
        topbarHeight: 56,
        footerHeight: 100,
        belowCardHeight: Number.NaN,
        stickyDockHeight: -30,
        bottomGap: -10,
      }),
    ).toBe(base);
    expect(
      computeTableScrollMaxHeight({
        viewportHeight: 900,
        topbarHeight: 56,
        footerHeight: 100,
        bottomGap: Number.NaN,
      }),
    ).toBe(base);
  });

  it("counts only short footnote-like content below the card", () => {
    expect(resolveBelowCardHeight(0)).toBe(0);
    expect(resolveBelowCardHeight(-20)).toBe(0);
    expect(resolveBelowCardHeight(Number.NaN)).toBe(0);
    expect(resolveBelowCardHeight(Number.POSITIVE_INFINITY)).toBe(0);
    expect(resolveBelowCardHeight(40)).toBe(40);
    expect(resolveBelowCardHeight(96)).toBe(96);
    expect(resolveBelowCardHeight(96.1)).toBe(0);
    expect(resolveBelowCardHeight(240)).toBe(0);
  });
});
