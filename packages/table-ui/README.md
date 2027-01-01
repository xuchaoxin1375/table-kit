## table-kit-ui

面向 React 19 + TypeScript 的表格原语、浮层、筛选与语义样式包。

### 安装

```bash
pnpm add table-kit-ui table-kit-presets react@19 react-dom@19
```

`react` 与 `react-dom` 是 peerDependencies，由宿主提供；当前只提供 ESM 构建，请使用支持 `exports` 的打包器与 TypeScript `moduleResolution: "bundler"` 或 `"nodeNext"`。

### 快速开始

```tsx
import { BulkActionBar, ResizableColgroup, TableFooter } from "table-kit-ui";
import "table-kit-ui/styles.css";
```

根入口以及 `table-kit-ui/table`、`table-kit-ui/overlays`、`table-kit-ui/filters`、`table-kit-ui/ui`、`table-kit-ui/hooks` 子路径均可按需导入。

### 样式与主题

- 样式入口：`table-kit-ui/styles.css`，包含组件样式、玻璃预设与无 `backdrop-filter`、减少透明、高对比回退。
- 默认令牌定义在零优先级的 `:where(:root)`，宿主可以在自己的样式中覆盖 `--c-*`、`--glass-*` 等语义变量。
- 深色令牌默认通过 `:where(:root[data-theme="dark"])` 提供；在 `<html>` 上设置 `data-theme="dark"` 即可启用，也可以自行映射宿主主题令牌。
- 包内样式包含少量基础排版与表格类名契约；宿主只需引入一次，不要复制组件样式。

### 图标

默认使用包内静态 `Icon`。宿主可通过 `IconProvider` 注入自己的图标系统：

```tsx
import { IconProvider } from "table-kit-ui";

<IconProvider renderIcon={({ name, size, className }) => (
  <HostIcon name={name} size={size} className={className} />
)}>
  <App />
</IconProvider>;
```

### 主要导出

- 表格：`ResizableColgroup`、`FillerHeaderCell`、`FillerBodyCell`、`ColumnResizer`、`TableFooter`、`TablePagination`、`TableOverlayScrollbars`
- 批量与视图：`BulkActionBar`、`BulkActionTrigger`、`SelectionScopeMenu`、`ViewModeToggle`、`CardDisplayModeToggle`、`CardListOptions`、`CardDetailPanel`
- 浮层与筛选：`AnchoredPopover`、`Dialog`、`FilterBottomSheet`、`FilterConditionsPanel`、`FilterConditionChips`、`ColumnFilterPopover`、`FilterGroupTabsPanel`、`ToolbarMoreSheet`、`RowContextMenu`、`RowActionBubble`、`DisplayPanel`
- Hooks 与工具：`useTablePreferences`、`useBulkMode`、`useColumnAutoFit`、`useColumnOrderDrag`、`useToolbarTier`、`useViewMode`、`useCardDisplayMode`、`useStickyFooterHeight`

组件只接收受控 props、插槽与回调；数据请求、URL 状态、权限、导出后端与业务字段留在宿主。完整用法、四档能力清单与可复制模板见 [table-kit 仓库](https://github.com/xuchaoxin1375/table-kit)。

### 许可

[MIT](./LICENSE)
