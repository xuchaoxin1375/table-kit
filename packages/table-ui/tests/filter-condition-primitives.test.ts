import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { FilterConditionSpec } from "@table-kit/core";
import { FilterConditionChips } from "../src/filters/FilterConditionChips.js";

type NarrowOperator = "contains" | "equals" | "startsWith" | "endsWith";
type NarrowField = "name" | "status";

const narrowSpec: FilterConditionSpec<NarrowField, NarrowOperator> = {
  fields: [
    {
      field: "name",
      label: "名称",
      kind: "text",
      operators: ["contains", "equals", "startsWith", "endsWith"],
      defaultOperator: "contains",
      placeholder: "输入名称",
      options: [],
    },
    {
      field: "status",
      label: "状态",
      kind: "enum",
      operators: ["equals"],
      defaultOperator: "equals",
      placeholder: "选择状态",
      options: [{ value: "active", label: "启用" }],
    },
  ],
  fieldMap: {
    name: {
      field: "name",
      label: "名称",
      kind: "text",
      operators: ["contains", "equals", "startsWith", "endsWith"],
      defaultOperator: "contains",
      placeholder: "输入名称",
      options: [],
    },
    status: {
      field: "status",
      label: "状态",
      kind: "enum",
      operators: ["equals"],
      defaultOperator: "equals",
      placeholder: "选择状态",
      options: [{ value: "active", label: "启用" }],
    },
  },
  maxConditions: 5,
  operatorLabels: {
    contains: "包含",
    equals: "等于",
    startsWith: "开头是",
    endsWith: "结尾是",
  },
};

describe("FilterConditionChips", () => {
  it("supports host-provided summaries and narrow operator types", () => {
    const html = renderToStaticMarkup(
      createElement(FilterConditionChips<NarrowField, NarrowOperator>, {
        state: {
          match: "all",
          conditions: [
            { field: "name", operator: "contains", value: "edge" },
            { field: "status", operator: "equals", value: "active" },
          ],
        },
        spec: narrowSpec,
        onEdit: () => undefined,
        onRemove: () => undefined,
        onClearAll: () => undefined,
        summarizeCondition: (condition) => `${condition.field}:${condition.value}`,
      }),
    );
    expect(html).toContain("全部满足 (AND)");
    expect(html).toContain("name:edge");
    expect(html).toContain("status:active");
    expect(html).not.toContain("名称 包含 edge");
  });
});
