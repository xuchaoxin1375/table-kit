import { describe, expect, it } from "vitest";
import { routeTableViewportScroll } from "../src/table-viewport.js";

const base = {
  pageScrollY: 0,
  pageMaxScrollY: 400,
  tableTop: 360,
  dockTop: 56,
  tableScrollTop: 0,
  tableMaxScrollTop: 500,
};

describe("routeTableViewportScroll", () => {
  it("scrolls the page first while the table header has not reached the dock line", () => {
    expect(routeTableViewportScroll({ ...base, deltaY: 120 })).toEqual({
      pageDeltaY: 120,
      tableDeltaY: 0,
    });
  });

  it("hands the leftover delta to the table once the dock line is reached", () => {
    expect(routeTableViewportScroll({ ...base, deltaY: 380 })).toEqual({
      pageDeltaY: 304,
      tableDeltaY: 76,
    });
  });

  it("chains crossing-dock remainder back to the page after the table reaches bottom", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        tableMaxScrollTop: 100,
        deltaY: 500,
      }),
    ).toEqual({ pageDeltaY: 400, tableDeltaY: 100 });
  });

  it("continues to the page after the table reaches the bottom", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 304,
        tableTop: 56,
        tableScrollTop: 500,
        deltaY: 120,
      }),
    ).toEqual({ pageDeltaY: 96, tableDeltaY: 0 });

    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 304,
        tableTop: 56,
        tableScrollTop: 450,
        deltaY: 120,
      }),
    ).toEqual({ pageDeltaY: 70, tableDeltaY: 50 });
  });

  it("still gives the table the delta if the page cannot reach the dock line", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        pageMaxScrollY: 100,
        deltaY: 300,
      }),
    ).toEqual({ pageDeltaY: 100, tableDeltaY: 200 });
  });

  it("scrolls the table internally before moving the page when docked", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 304,
        tableTop: 56,
        deltaY: 100,
      }),
    ).toEqual({ pageDeltaY: 0, tableDeltaY: 100 });
  });

  it("scrolls the table up first, then moves the page up after reaching the top", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 304,
        tableTop: 56,
        tableScrollTop: 120,
        deltaY: -80,
      }),
    ).toEqual({ pageDeltaY: 0, tableDeltaY: -80 });

    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 304,
        tableTop: 56,
        tableScrollTop: 30,
        deltaY: -80,
      }),
    ).toEqual({ pageDeltaY: -50, tableDeltaY: -30 });
  });

  it("sends upward scrolling straight to the page while the table is undocked", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 120,
        tableTop: 240,
        tableScrollTop: 200,
        deltaY: -80,
      }),
    ).toEqual({ pageDeltaY: -80, tableDeltaY: 0 });
  });

  it("clamps scrolling at the page and table boundaries", () => {
    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 0,
        deltaY: -80,
      }),
    ).toEqual({ pageDeltaY: 0, tableDeltaY: 0 });

    expect(
      routeTableViewportScroll({
        ...base,
        pageScrollY: 304,
        tableTop: 56,
        tableScrollTop: 500,
        pageMaxScrollY: 304,
        deltaY: 80,
      }),
    ).toEqual({ pageDeltaY: 0, tableDeltaY: 0 });
  });

  it("returns zero for zero or non-finite deltas and sanitizes negative inputs", () => {
    expect(routeTableViewportScroll({ ...base, deltaY: Number.NaN })).toEqual({
      pageDeltaY: 0,
      tableDeltaY: 0,
    });
    expect(routeTableViewportScroll({ ...base, deltaY: 0 })).toEqual({
      pageDeltaY: 0,
      tableDeltaY: 0,
    });
    expect(
      routeTableViewportScroll({
        ...base,
        pageMaxScrollY: -10,
        tableMaxScrollTop: Number.POSITIVE_INFINITY,
        deltaY: 20,
      }),
    ).toEqual({ pageDeltaY: 0, tableDeltaY: 0 });
  });
});
