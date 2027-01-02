import { createElement, createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableOverlayScrollbars } from "../src/table/TableOverlayScrollbars.js";
import { TableScrollbar } from "../src/table/TableScrollbar.js";

describe("TableScrollbar", () => {
  it("renders the hidden proxy track with an accessible name and no extra tab stop", () => {
    const targetRef = createRef<HTMLElement>();
    const html = renderToStaticMarkup(
      createElement(TableScrollbar, {
        targetRef,
        label: "横向滚动条目列表",
      }),
    );

    expect(html).toContain('class="table-scrollbar"');
    expect(html).toMatch(/class="table-scrollbar"[^>]*hidden=""/);
    expect(html).toContain('class="table-scrollbar-track"');
    expect(html).toContain('aria-label="横向滚动条目列表"');
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('class="table-scrollbar-spacer"');
  });

  it("marks the proxy track hidden when showTrack is false", () => {
    const targetRef = createRef<HTMLElement>();
    const html = renderToStaticMarkup(
      createElement(TableScrollbar, {
        targetRef,
        label: "横向滚动条目列表",
        showTrack: false,
      }),
    );

    expect(html).toContain('data-track="hidden"');
    expect(html).toContain('class="table-scrollbar-track"');
    expect(html).toContain('aria-label="横向滚动条目列表"');
  });
});

describe("TableOverlayScrollbars", () => {
  it("renders horizontal and vertical lanes with labelled arrows and idle tracks", () => {
    const targetRef = createRef<HTMLElement>();
    const html = renderToStaticMarkup(
      createElement(TableOverlayScrollbars, {
        targetRef,
        horizontalLabel: "横向滚动条目列表",
        verticalLabel: "纵向滚动条目列表",
      }),
    );

    expect(html).toContain("table-overlay-scrollbar table-overlay-scrollbar-x");
    expect(html).toContain("table-overlay-scrollbar table-overlay-scrollbar-y");
    expect(html.match(/class="table-overlay-lane"/g)).toHaveLength(2);
    expect(html.match(/class="table-overlay-track"/g)).toHaveLength(2);
    expect(html.match(/class="table-overlay-thumb"/g)).toHaveLength(2);
    expect(html.match(/data-idle="true"/g)).toHaveLength(2);

    for (const label of [
      "横向滚动条目列表：向左",
      "横向滚动条目列表：向右",
      "纵向滚动条目列表：向上",
      "纵向滚动条目列表：向下",
    ]) {
      expect(html).toContain(`aria-label="${label}"`);
    }
    expect(html.match(/disabled=""/g)).toHaveLength(4);
    expect(html.match(/tabindex="-1"/g)?.length).toBeGreaterThanOrEqual(6);
    expect(html).toContain('aria-label="横向滚动条目列表"');
    expect(html).toContain('aria-label="纵向滚动条目列表"');
  });

  it("hides track chrome and arrow buttons when showTrack is false", () => {
    const targetRef = createRef<HTMLElement>();
    const html = renderToStaticMarkup(
      createElement(TableOverlayScrollbars, {
        targetRef,
        horizontalLabel: "横向滚动条目列表",
        verticalLabel: "纵向滚动条目列表",
        showTrack: false,
      }),
    );

    expect(html.match(/data-track="hidden"/g)).toHaveLength(2);
    expect(html).not.toContain("table-overlay-arrow");
    expect(html.match(/class="table-overlay-lane"/g)).toHaveLength(2);
    expect(html.match(/class="table-overlay-track"/g)).toHaveLength(2);
    expect(html.match(/class="table-overlay-thumb"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="横向滚动条目列表"');
    expect(html).toContain('aria-label="纵向滚动条目列表"');
  });
});
