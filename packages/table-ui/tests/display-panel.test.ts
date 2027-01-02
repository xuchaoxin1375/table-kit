import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DisplayPanel } from "../src/table/DisplayPanel.js";
import type {
  BaseColumnConfig,
  TablePrefsController,
  TablePrefsState,
} from "table-kit-core";

const columns: readonly BaseColumnConfig<"name" | "status">[] = [
  { key: "name", label: "名称", width: 220, min: 140, max: 520, required: true },
  { key: "status", label: "状态", width: 100, min: 80, max: 200 },
];
const optionalColumns = ["status"] as const;

function makePrefs(): TablePrefsController<
  BaseColumnConfig<"name" | "status">,
  "status"
> {
  const defaults: TablePrefsState<"name" | "status", "status"> = {
    columns: { status: true },
    columnOrder: ["name", "status"],
    widths: { name: 220, status: 100 },
  };
  return {
    prefs: defaults,
    defaults,
    visibleColumns: [...columns],
    setWidth: () => undefined,
    setVisible: () => undefined,
    moveColumn: () => undefined,
    moveColumnTo: () => undefined,
    resetColumns: () => undefined,
    resetWidths: () => undefined,
    resetOrder: () => undefined,
    reset: () => undefined,
  };
}

describe("DisplayPanel", () => {
  it("keeps the operation guide in a closed info popover by default", () => {
    const html = renderToStaticMarkup(
      createElement(DisplayPanel, {
        prefs: makePrefs(),
        columns,
        optionalColumns,
        onClose: () => undefined,
      }),
    );

    expect(html).toContain('class="icon-btn icon-btn-sm display-help-toggle"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-label="展开操作说明"');
    expect(html).not.toContain("display-guide-popover");
    expect(html).not.toContain("显示列：");
    expect(html).toContain("显示列");
    expect(html).not.toContain("固定列");
    expect(html).not.toContain("可选列");
    expect(html).toContain("恢复默认显示列");
    expect(html).toContain("恢复全部默认");
    expect(html).toContain("完成");
  });

  it("lists every column in one visibility list without fixed/optional sections", () => {
    const html = renderToStaticMarkup(
      createElement(DisplayPanel, {
        prefs: makePrefs(),
        columns,
        optionalColumns,
        onClose: () => undefined,
      }),
    );
    const toggles = [
      ...html.matchAll(
        /<label class="display-item display-toggle-item[^"]*"[^>]*>.*?<\/label>/gs,
      ),
    ].map((match) => match[0]);

    expect(html).toContain("2/2 已显示");
    expect(toggles).toHaveLength(2);
    const nameToggle = toggles.find((markup) => markup.includes("名称"));
    const statusToggle = toggles.find((markup) => markup.includes("状态"));
    expect(nameToggle).toBeDefined();
    expect(nameToggle).toContain('checked=""');
    expect(nameToggle).toContain('disabled=""');
    expect(nameToggle).toContain("始终显示，不可隐藏");
    expect(statusToggle).toBeDefined();
    expect(statusToggle).toContain('checked=""');
    expect(statusToggle).not.toContain('disabled=""');
  });

  it("lets hosts make every column toggleable by passing all columns as optional", () => {
    const flexibleColumns: readonly BaseColumnConfig<"name" | "status">[] = [
      { key: "name", label: "名称", width: 220, min: 140, max: 520 },
      { key: "status", label: "状态", width: 100, min: 80, max: 200 },
    ];
    const flexibleOptional = ["name", "status"] as const;
    const defaults: TablePrefsState<"name" | "status", "name" | "status"> = {
      columns: { name: true, status: false },
      columnOrder: ["name", "status"],
      widths: { name: 220, status: 100 },
    };
    const html = renderToStaticMarkup(
      createElement(DisplayPanel, {
        prefs: {
          prefs: defaults,
          defaults: { ...defaults, columns: { name: true, status: true } },
          visibleColumns: [flexibleColumns[0]!],
          setWidth: () => undefined,
          setVisible: () => undefined,
          moveColumn: () => undefined,
          moveColumnTo: () => undefined,
          resetColumns: () => undefined,
          resetWidths: () => undefined,
          resetOrder: () => undefined,
          reset: () => undefined,
        },
        columns: flexibleColumns,
        optionalColumns: flexibleOptional,
        onClose: () => undefined,
      }),
    );
    const toggles = [
      ...html.matchAll(
        /<label class="display-item display-toggle-item[^"]*"[^>]*>.*?<\/label>/gs,
      ),
    ].map((match) => match[0]);

    expect(toggles).toHaveLength(2);
    expect(toggles.find((markup) => markup.includes("名称"))).not.toContain('disabled=""');
    expect(toggles.find((markup) => markup.includes("状态"))).not.toContain('disabled=""');
    expect(toggles.find((markup) => markup.includes("名称"))).toContain('checked=""');
    expect(toggles.find((markup) => markup.includes("状态"))).not.toContain('checked=""');
    expect(html).toContain("1/2 已显示");
  });

  it("renders icons on all footer actions and disables default resets", () => {
    const html = renderToStaticMarkup(
      createElement(DisplayPanel, {
        prefs: makePrefs(),
        columns,
        optionalColumns,
        onClose: () => undefined,
      }),
    );
    const buttons = [...html.matchAll(/<button\b[^>]*>.*?<\/button>/gs)].map(
      (match) => match[0],
    );

    for (const label of ["恢复默认显示列", "恢复全部默认", "完成"]) {
      const button = buttons.find((markup) => markup.includes(label));
      expect(button, `missing footer button: ${label}`).toBeDefined();
      expect(button).toContain("<svg");
    }
    expect(
      buttons.find((markup) => markup.includes("恢复默认显示列")),
    ).toContain('disabled=""');
    expect(buttons.find((markup) => markup.includes("恢复全部默认"))).toContain(
      'disabled=""',
    );
  });

  it("renders best-fit controls for visible columns and disables hidden columns", () => {
    const prefs = makePrefs();
    prefs.prefs = { ...prefs.prefs, columns: { status: false } };
    const html = renderToStaticMarkup(
      createElement(DisplayPanel, {
        prefs,
        columns,
        optionalColumns,
        fit: { fitColumn: () => 200, fitVisible: () => 1 },
        onClose: () => undefined,
      }),
    );
    const buttons = [...html.matchAll(/<button\b[^>]*>.*?<\/button>/gs)].map(
      (match) => match[0],
    );
    const fitAll = buttons.find((markup) => markup.includes('data-display-fit-all=""'));
    const fitName = buttons.find((markup) =>
      markup.includes('data-display-fit-column="name"'),
    );
    const fitStatus = buttons.find((markup) =>
      markup.includes('data-display-fit-column="status"'),
    );
    expect(fitAll).toBeDefined();
    expect(fitAll).not.toContain('disabled=""');
    expect(fitName).toBeDefined();
    expect(fitName).not.toContain('disabled=""');
    expect(fitStatus).toBeDefined();
    expect(fitStatus).toContain('disabled=""');
    expect(html).toContain("已隐藏");
    expect(html).toContain("隐藏列不参与自适应");
  });

  it("disables every best-fit entry with a visible reason when unavailable", () => {
    const html = renderToStaticMarkup(
      createElement(DisplayPanel, {
        prefs: makePrefs(),
        columns,
        optionalColumns,
        fit: { fitColumn: () => 200, fitVisible: () => 2 },
        fitUnavailableReason: "当前为卡片视图，切换到表格视图后可用",
        onClose: () => undefined,
      }),
    );
    const buttons = [...html.matchAll(/<button\b[^>]*>.*?<\/button>/gs)].map(
      (match) => match[0],
    );
    const fitButtons = buttons.filter(
      (markup) =>
        markup.includes("data-display-fit-all") ||
        markup.includes("data-display-fit-column"),
    );
    expect(fitButtons).toHaveLength(3);
    for (const button of fitButtons) expect(button).toContain('disabled=""');
    expect(html).toContain("当前为卡片视图，切换到表格视图后可用");
  });
});
