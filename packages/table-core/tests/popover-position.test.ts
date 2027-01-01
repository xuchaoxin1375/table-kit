import { describe, expect, it } from "vitest";
import { computeAnchoredPopoverHorizontal } from "../src/popover-position.js";

describe("computeAnchoredPopoverHorizontal", () => {
  it("clamps the popover inside viewport margins and optional left boundary", () => {
    expect(
      computeAnchoredPopoverHorizontal({
        anchorLeft: 80,
        containerLeft: null,
        containerWidth: 0,
        isNarrow: false,
        maxWidth: 360,
        margin: 12,
        narrowInset: 8,
        viewportWidth: 1280,
        rightBoundary: 1200,
        leftBoundary: 200,
      }),
    ).toEqual({ left: 200, width: 360 });
  });

  it("keeps the default behavior when no left boundary is provided", () => {
    expect(
      computeAnchoredPopoverHorizontal({
        anchorLeft: 100,
        containerLeft: null,
        containerWidth: 0,
        isNarrow: false,
        maxWidth: 320,
        margin: 12,
        narrowInset: 8,
        viewportWidth: 800,
        rightBoundary: 800,
      }),
    ).toEqual({ left: 100, width: 320 });
  });
});
