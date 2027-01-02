import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TableFooter } from "../src/table/TableFooter.js";
import { TablePagination } from "../src/table/TablePagination.js";

describe("TableFooter", () => {
  it("renders the shared sticky footer structure with optional slots", () => {
    const html = renderToStaticMarkup(
      createElement(TableFooter, {
        summary: "第 11–20 条，共 42 条",
        compactSummary: "11–20 / 42",
        pageSize: { value: 10, options: [5, 10, 20], onChange: () => undefined },
        pagination: createElement(TablePagination, {
          page: 2,
          totalPages: 5,
          label: "条目分页",
          onPageChange: () => undefined,
        }),
        scrollbar: createElement("div", { className: "test-scrollbar" }, "横向滚动条"),
      }),
    );

    expect(html).toContain("table-footer-structured");
    expect(html).toContain("table-footer-sticky");
    expect(html).toContain('class="table-footer-scrollbar"');
    expect(html).toContain("test-scrollbar");
    expect(html).toContain("table-footer-summary");
    expect(html).toContain("table-footer-summary-full");
    expect(html).toContain("table-footer-summary-compact");
    expect(html).toContain("11–20 / 42");
    expect(html).toContain("每页");
    expect(html).toContain('aria-label="条目分页"');
    expect(html).toContain("pagination-compact");
    expect(html).toContain("page-indicator");
  });

  it("keeps a custom current page size selectable in the desktop footer", () => {
    const html = renderToStaticMarkup(
      createElement(TableFooter, {
        summary: "第 1–15 条，共 26 条",
        pageSize: { value: 15, options: [5, 10, 20], onChange: () => undefined },
      }),
    );

    expect(html).toContain('<option value="15" selected="">15</option>');
  });

  it("renders compact pagination controls with a page indicator", () => {
    const html = renderToStaticMarkup(
      createElement(TablePagination, {
        page: 2,
        totalPages: 5,
        label: "条目分页",
        onPageChange: () => undefined,
      }),
    );

    expect(html).toContain('class="pagination pagination-desktop"');
    expect(html).toContain('class="pagination pagination-compact"');
    expect(html).toContain('class="page-indicator"');
    expect(html).toContain("2 / 5");
    expect(html).toContain("跳转");
  });

  it("keeps a static page indicator when no jump or page size sheet is available", () => {
    const html = renderToStaticMarkup(
      createElement(TablePagination, {
        page: 1,
        totalPages: 1,
        onPageChange: () => undefined,
      }),
    );

    expect(html).not.toContain("pagination-jump");
    expect(html).toContain("page-indicator-static");
  });

  it("supports an in-flow footer for inner scroll areas", () => {
    const html = renderToStaticMarkup(
      createElement(TableFooter, {
        summary: "共 3 条",
        sticky: false,
      }),
    );

    expect(html).toContain("table-footer-structured");
    expect(html).not.toContain("table-footer-sticky");
    expect(html).not.toContain("page-size");
  });
});
