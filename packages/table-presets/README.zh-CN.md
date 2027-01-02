## table-kit-presets

[English](./README.md) | 简体中文

`table-kit` 的四档能力清单与继承解析：`basic`、`lookup`、`action`、`workbench` 共享同一套实现，只通过能力开关组合；不提供大而全的总控组件。

### 安装

```bash
pnpm add table-kit-presets
```

也可使用 `npm install table-kit-presets`。当前只提供 ESM 构建。本包与 `table-kit-core`、`table-kit-ui` 同版本发布，直接安装 `table-kit-core` 时请保持版本一致。

### 预设

| 档位 | 继承 | 追加能力 |
| --- | --- | --- |
| `basic` | — | `sorting`、`columnResize`、`pagination`、`stickyFooter`、`tableStates`、`horizontalScroll`、`proxyScrollbar` |
| `lookup` | `basic` | `search`、`columnFilter` |
| `action` | `lookup` | `selection`、`bulkMode`、`bulkSelectionScope`、`rowActions`、`export`、`toolbarTiers`、`viewMode`、`cardDisplayMode`、`cardDetailPanel`、`rowContextMenu` |
| `workbench` | `action` | `displayPanel`、`columnOrder`、`conditionFilter`、`dualFilter`、`filterExportMenu`、`filterGroupTabs`、`overlayScrollbars` |

基础档起包含表尾横向代理滚动条（`proxyScrollbar`）；工作台档追加带双轴常驻滚动条的独立滚动视口（`overlayScrollbars`）。

### 示例

```ts
import { hasTableCapability, resolveTablePreset } from "table-kit-presets";

const preset = resolveTablePreset("action");
console.log(preset.chain); // ["basic", "lookup", "action"]

if (hasTableCapability("action", "bulkMode")) {
  // 启用批量模式
}
```

四档只描述默认能力，页面仍按需组合 [`table-kit-ui`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.md) 原语或复制 [`recipes/`](https://github.com/xuchaoxin1375/table-kit/blob/main/recipes/README.md) 模板。四档交互见[在线示例](https://xuchaoxin1375.github.io/table-kit/)。

### API 参考

完整类型与声明见 `dist/index.d.ts`；主要导出为 `TABLE_PRESET_IDS`、`TABLE_PRESETS`、`resolveTablePreset`、`hasTableCapability` 与 `listTablePresetIds`。

### 相关包

- [`table-kit-core`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-core/README.md)——纯 TypeScript 逻辑与类型
- [`table-kit-ui`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.md)——React 19 组件、浮层、筛选、hooks 与样式

### 许可

[MIT](./LICENSE)
