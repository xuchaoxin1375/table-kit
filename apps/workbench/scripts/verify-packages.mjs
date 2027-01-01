import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { summarizeSelection } from "@table-kit/core";
import { resolveTablePreset } from "@table-kit/presets";
import { TablePagination } from "@table-kit/ui";

const html = renderToStaticMarkup(
  React.createElement(TablePagination, {
    page: 1,
    totalPages: 2,
    label: "分页",
    onPageChange: () => undefined,
  }),
);
if (!html.includes('aria-label="分页"')) {
  throw new Error("Built @table-kit/ui TablePagination did not render expected markup.");
}
if (resolveTablePreset("action").chain.join(">") !== "basic>lookup>action") {
  throw new Error("Built @table-kit/presets did not resolve the action preset chain.");
}
if (summarizeSelection(new Set(["a"]), ["a", "b"]).inFilter !== 1) {
  throw new Error("Built @table-kit/core selection summary is incorrect.");
}
console.log("package smoke test passed");
