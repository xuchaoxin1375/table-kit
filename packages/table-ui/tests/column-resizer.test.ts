import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ColumnResizer } from "../src/table/ColumnResizer.js";

describe("ColumnResizer", () => {
  it("advertises auto-fit when provided and restore fallback otherwise", () => {
    const base = {
      label: "域名",
      width: 200,
      min: 160,
      max: 360,
      defaultWidth: 200,
      onChange: vi.fn(),
    };
    const auto = renderToStaticMarkup(createElement(ColumnResizer, { ...base, onAutoFit: vi.fn() }));
    expect(auto).toContain("双击按当前页内容自适应");
    expect(auto).toContain("Enter 恢复默认");

    const fallback = renderToStaticMarkup(createElement(ColumnResizer, base));
    expect(fallback).toContain("双击恢复默认");
    expect(fallback).not.toContain("双击按当前页内容自适应");
  });
});
