import { describe, expect, it } from "vitest";
import {
  PAGE_SCROLLBAR_MIN_THUMB_HEIGHT,
  computePageScrollbarThumb,
  computeVerticalScrollbarThumb,
  scrollTopForThumbCenter,
  scrollTopFromThumbDrag,
} from "../src/page-scrollbar.js";

describe("vertical scrollbar geometry", () => {
  it("keeps the legacy page-scrollbar export as an alias of the vertical geometry", () => {
    expect(computePageScrollbarThumb).toBe(computeVerticalScrollbarThumb);
  });

  it("hides when content does not overflow beyond 1px tolerance", () => {
    expect(
      computeVerticalScrollbarThumb({ scrollHeight: 500, clientHeight: 500, trackHeight: 500, scrollTop: 0 }),
    ).toEqual({ visible: false, thumbHeight: 0, maxOffset: 0, offset: 0, maxScroll: 0 });
    expect(
      computeVerticalScrollbarThumb({ scrollHeight: 501, clientHeight: 500, trackHeight: 500, scrollTop: 0 }),
    ).toEqual({ visible: false, thumbHeight: 0, maxOffset: 0, offset: 0, maxScroll: 1 });
    expect(
      computeVerticalScrollbarThumb({ scrollHeight: 502, clientHeight: 500, trackHeight: 500, scrollTop: 0 }),
    ).toMatchObject({ visible: true, maxScroll: 2 });
  });

  it("computes proportional thumb height, minimum height and mapped offset", () => {
    expect(
      computeVerticalScrollbarThumb({ scrollHeight: 1000, clientHeight: 300, trackHeight: 300, scrollTop: 0 }),
    ).toEqual({ visible: true, thumbHeight: 90, maxOffset: 210, offset: 0, maxScroll: 700 });

    const middle = computeVerticalScrollbarThumb({
      scrollHeight: 1000,
      clientHeight: 300,
      trackHeight: 300,
      scrollTop: 350,
    });
    expect(middle.offset).toBeCloseTo(105);
    expect(middle.thumbHeight).toBe(90);

    const tiny = computeVerticalScrollbarThumb({
      scrollHeight: 10000,
      clientHeight: 300,
      trackHeight: 300,
      scrollTop: 9700,
    });
    expect(tiny.thumbHeight).toBe(PAGE_SCROLLBAR_MIN_THUMB_HEIGHT);
    expect(tiny.maxOffset).toBe(300 - PAGE_SCROLLBAR_MIN_THUMB_HEIGHT);
    expect(tiny.offset).toBe(tiny.maxOffset);
  });

  it("clamps scrollTop and falls back for non-positive metrics", () => {
    expect(
      computeVerticalScrollbarThumb({
        scrollHeight: 1000,
        clientHeight: 300,
        trackHeight: 300,
        scrollTop: -40,
      }).offset,
    ).toBe(0);
    expect(
      computeVerticalScrollbarThumb({
        scrollHeight: 1000,
        clientHeight: 300,
        trackHeight: 300,
        scrollTop: 9999,
      }),
    ).toMatchObject({ offset: 210, maxOffset: 210 });

    expect(
      computeVerticalScrollbarThumb({ scrollHeight: 1000, clientHeight: 300, trackHeight: 0, scrollTop: 50 }),
    ).toEqual({ visible: false, thumbHeight: 0, maxOffset: 0, offset: 0, maxScroll: 700 });
    expect(
      computeVerticalScrollbarThumb({ scrollHeight: 1000, clientHeight: 0, trackHeight: 300, scrollTop: 0 }),
    ).toMatchObject({ visible: false });
  });

  it("maps thumb drag and click positions with clamping", () => {
    expect(
      scrollTopFromThumbDrag({ startScrollTop: 100, deltaY: 100, maxScroll: 700, maxOffset: 210 }),
    ).toBeCloseTo(433.333, 2);
    expect(
      scrollTopFromThumbDrag({ startScrollTop: 600, deltaY: 999, maxScroll: 700, maxOffset: 210 }),
    ).toBe(700);
    expect(
      scrollTopFromThumbDrag({ startScrollTop: 100, deltaY: -999, maxScroll: 700, maxOffset: 210 }),
    ).toBe(0);
    expect(
      scrollTopFromThumbDrag({ startScrollTop: 900, deltaY: 10, maxScroll: 700, maxOffset: 0 }),
    ).toBe(700);

    expect(
      scrollTopForThumbCenter({ pointerY: 100, thumbHeight: 40, maxScroll: 600, maxOffset: 200 }),
    ).toBeCloseTo(240);
    expect(
      scrollTopForThumbCenter({ pointerY: -10, thumbHeight: 40, maxScroll: 600, maxOffset: 200 }),
    ).toBe(0);
    expect(
      scrollTopForThumbCenter({ pointerY: 999, thumbHeight: 40, maxScroll: 600, maxOffset: 200 }),
    ).toBe(600);
    expect(
      scrollTopForThumbCenter({ pointerY: 100, thumbHeight: 40, maxScroll: 600, maxOffset: 0 }),
    ).toBe(0);
  });
});
