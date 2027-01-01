import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActionLimitButton } from "../src/table/ActionLimitButton.js";

describe("ActionLimitButton", () => {
  it("keeps a limited action focusable and marks it aria-disabled", () => {
    const html = renderToStaticMarkup(
      createElement(ActionLimitButton, {
        limitReason: "最多选择 100 项",
        disabled: true,
        title: "批量导出",
      }, "批量导出"),
    );
    expect(html).toContain('aria-disabled="true"');
    expect(html).not.toContain(" disabled=\"\"");
    expect(html).not.toContain('title="批量导出"');
  });

  it("renders a normal disabled button when there is no limit reason", () => {
    const html = renderToStaticMarkup(
      createElement(ActionLimitButton, { disabled: true, title: "批量导出" }, "批量导出"),
    );
    expect(html).toContain('disabled=""');
    expect(html).not.toContain("aria-disabled");
    expect(html).toContain('title="批量导出"');
  });
});
