import { describe, expect, it } from "vitest";
import {
  TABLE_SCROLLBAR_ARROW_STEP_X,
  TABLE_SCROLLBAR_MIN_THUMB_WIDTH,
  computeTableScrollbarThumb,
  scrollByArrowStep,
  scrollLeftForThumbCenter,
  scrollLeftFromThumbDrag,
} from "../src/table-scrollbar.js";

describe("table horizontal scrollbar geometry", () => {
  it("hides when content does not overflow beyond 1px tolerance", () => {
    expect(
      computeTableScrollbarThumb({ scrollWidth: 400, clientWidth: 400, trackWidth: 400, scrollLeft: 0 }),
    ).toEqual({ visible: false, thumbWidth: 0, maxOffset: 0, offset: 0, maxScroll: 0 });
    expect(
      computeTableScrollbarThumb({ scrollWidth: 401, clientWidth: 400, trackWidth: 400, scrollLeft: 0 }),
    ).toEqual({ visible: false, thumbWidth: 0, maxOffset: 0, offset: 0, maxScroll: 1 });
    expect(
      computeTableScrollbarThumb({ scrollWidth: 402, clientWidth: 400, trackWidth: 400, scrollLeft: 0 }),
    ).toMatchObject({ visible: true, maxScroll: 2 });
  });

  it("computes proportional thumb width, minimum width and mapped offset", () => {
    expect(
      computeTableScrollbarThumb({ scrollWidth: 1000, clientWidth: 400, trackWidth: 400, scrollLeft: 0 }),
    ).toEqual({ visible: true, thumbWidth: 160, maxOffset: 240, offset: 0, maxScroll: 600 });

    const middle = computeTableScrollbarThumb({
      scrollWidth: 1000,
      clientWidth: 400,
      trackWidth: 400,
      scrollLeft: 300,
    });
    expect(middle.offset).toBeCloseTo(120);
    expect(middle.thumbWidth).toBe(160);

    const tiny = computeTableScrollbarThumb({
      scrollWidth: 10000,
      clientWidth: 400,
      trackWidth: 400,
      scrollLeft: 9800,
    });
    expect(tiny.thumbWidth).toBe(TABLE_SCROLLBAR_MIN_THUMB_WIDTH);
    expect(tiny.maxOffset).toBe(400 - TABLE_SCROLLBAR_MIN_THUMB_WIDTH);
    expect(tiny.offset).toBe(tiny.maxOffset);
  });

  it("clamps scrollLeft and falls back for non-positive metrics", () => {
    const beforeStart = computeTableScrollbarThumb({
      scrollWidth: 1000,
      clientWidth: 400,
      trackWidth: 400,
      scrollLeft: -50,
    });
    expect(beforeStart.offset).toBe(0);

    const pastEnd = computeTableScrollbarThumb({
      scrollWidth: 1000,
      clientWidth: 400,
      trackWidth: 400,
      scrollLeft: 9999,
    });
    expect(pastEnd.offset).toBe(pastEnd.maxOffset);

    expect(
      computeTableScrollbarThumb({ scrollWidth: 1000, clientWidth: 400, trackWidth: 0, scrollLeft: 100 }),
    ).toEqual({ visible: false, thumbWidth: 0, maxOffset: 0, offset: 0, maxScroll: 600 });
    expect(
      computeTableScrollbarThumb({ scrollWidth: 1000, clientWidth: 0, trackWidth: 400, scrollLeft: 0 }),
    ).toMatchObject({ visible: false });
  });

  it("maps thumb drag and click positions with clamping", () => {
    expect(
      scrollLeftFromThumbDrag({ startScrollLeft: 100, deltaX: 100, maxScroll: 600, maxOffset: 200 }),
    ).toBe(400);
    expect(
      scrollLeftFromThumbDrag({ startScrollLeft: 500, deltaX: 999, maxScroll: 600, maxOffset: 200 }),
    ).toBe(600);
    expect(
      scrollLeftFromThumbDrag({ startScrollLeft: 100, deltaX: -999, maxScroll: 600, maxOffset: 200 }),
    ).toBe(0);
    expect(
      scrollLeftFromThumbDrag({ startScrollLeft: 700, deltaX: 10, maxScroll: 600, maxOffset: 0 }),
    ).toBe(600);

    expect(
      scrollLeftForThumbCenter({ pointerX: 100, thumbWidth: 50, maxScroll: 500, maxOffset: 200 }),
    ).toBeCloseTo(187.5);
    expect(
      scrollLeftForThumbCenter({ pointerX: -20, thumbWidth: 50, maxScroll: 500, maxOffset: 200 }),
    ).toBe(0);
    expect(
      scrollLeftForThumbCenter({ pointerX: 999, thumbWidth: 50, maxScroll: 500, maxOffset: 200 }),
    ).toBe(500);
    expect(
      scrollLeftForThumbCenter({ pointerX: 100, thumbWidth: 50, maxScroll: 500, maxOffset: 0 }),
    ).toBe(0);
  });

  it("steps by arrow clicks and clamps at scroll bounds", () => {
    expect(TABLE_SCROLLBAR_ARROW_STEP_X).toBe(80);
    expect(scrollByArrowStep({ current: 0, step: TABLE_SCROLLBAR_ARROW_STEP_X, maxScroll: 200 })).toBe(80);
    expect(scrollByArrowStep({ current: 180, step: TABLE_SCROLLBAR_ARROW_STEP_X, maxScroll: 200 })).toBe(200);
    expect(scrollByArrowStep({ current: 10, step: -TABLE_SCROLLBAR_ARROW_STEP_X, maxScroll: 200 })).toBe(0);
    expect(scrollByArrowStep({ current: 50, step: 80, maxScroll: 0 })).toBe(0);
  });
});
