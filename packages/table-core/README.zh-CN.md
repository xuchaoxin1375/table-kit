## table-kit-core

[English](./README.md) | 简体中文

`table-kit` 的纯 TypeScript 逻辑与类型包，不依赖 React 或 DOM，可在浏览器、Node.js 与测试环境复用。

### 安装

```bash
pnpm add table-kit-core
```

也可使用 `npm install table-kit-core`。当前只提供 ESM 构建。

### 内容

- 选择集合、批量模式、选择列显隐策略（`reserved` 常驻占位 / `on-demand` 批量态按需渲染与默认态首列内联复选框）与选择作用域汇总
- 分页与列宽几何、列偏好模型、偏好迁移
- 筛选条件模型、草稿转换、选项排序与过滤、导出辅助
- 工具栏分档、气泡定位、滚动条几何（横向代理、纵向滑块、视口高度预算与独立滚动视口纵向滚动归属 `routeTableViewportScroll`）与卡片显示模式
- 四档能力清单类型

### 示例

```ts
import { summarizeSelection, tableMinWidth, type ColumnWidthSpec } from "table-kit-core";

const selectedIds = new Set(["row-1"]);
const filteredIds = ["row-1", "row-2"];
const summary = summarizeSelection(selectedIds, filteredIds);

const widthSpec: ColumnWidthSpec = { key: "name", width: 160, min: 120, max: 240 };
const minWidth = tableMinWidth([widthSpec], { name: widthSpec.width }, 120);

console.log(summary.inFilter, minWidth);
```

### API 参考

完整 API 与类型声明见包内 `dist/*.d.ts`。设计说明、recipes 与示例见 [table-kit 仓库](https://github.com/xuchaoxin1375/table-kit)。

### 相关包

- [`table-kit-ui`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-ui/README.md)——React 19 组件、浮层、筛选、hooks 与样式
- [`table-kit-presets`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-presets/README.md)——四档表格能力预设

### 许可

[MIT](./LICENSE)
