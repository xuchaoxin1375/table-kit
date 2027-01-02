import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SelectionReveal } from "../src/table/SelectionReveal.js";

describe("SelectionReveal", () => {
  it("renders an inline row checkbox without reserving a selection column", () => {
    const html = renderToStaticMarkup(
      createElement(SelectionReveal, {
        kind: "row",
        checked: true,
        label: "选择条目 A",
        onChange: () => {},
        children: "条目 A",
      }),
    );
    expect(html).toContain('class="selection-reveal"');
    expect(html).toContain('class="row-check selection-reveal-check"');
    expect(html).toContain('aria-label="选择条目 A"');
    expect(html).toContain("checked");
    expect(html).toContain('class="selection-reveal-content">条目 A</div>');
  });

  it("renders a page checkbox variant for the first header cell", () => {
    const html = renderToStaticMarkup(
      createElement(SelectionReveal, {
        kind: "page",
        checked: false,
        disabled: true,
        label: "选择当前页全部条目",
        onChange: () => {},
        className: "custom-reveal",
        children: createElement("span", null, "名称"),
      }),
    );
    expect(html).toContain('class="selection-reveal custom-reveal"');
    expect(html).toContain('class="page-check selection-reveal-check"');
    expect(html).toContain("disabled");
    expect(html).toContain('class="selection-reveal-content"><span>名称</span></div>');
  });
});
