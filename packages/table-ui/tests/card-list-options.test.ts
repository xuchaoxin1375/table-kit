import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CardListOptions } from "../src/table/CardListOptions.js";

describe("CardListOptions", () => {
  it("renders sort and card display sections with grouped options", () => {
    const html = renderToStaticMarkup(
      createElement(CardListOptions, {
        sortValue: "name:asc",
        sortOptions: [
          { value: "name:asc", label: "名称升序", group: "常用" },
          { value: "createdAt:desc", label: "最新创建", group: "时间" },
        ],
        onSortChange: vi.fn(),
        cardDisplayMode: "detailed",
        onCardDisplayModeChange: vi.fn(),
        sortLabel: "排序方式",
        displayLabel: "密度",
      }),
    );
    expect(html.match(/class="toolbar-sheet-section"/g)).toHaveLength(2);
    expect(html).toContain('aria-label="排序方式"');
    expect(html).toContain('<optgroup label="常用">');
    expect(html).toContain('<optgroup label="时间">');
    expect(html).toContain("密度");
    expect(html).toContain("toolbar-sheet-view-switch");
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  });
});
