## table-kit-ui

面向 React 19 + TypeScript 的表格原语、浮层、筛选与语义样式包。

在线示例：[四档表格演示](https://xuchaoxin1375.github.io/table-kit/)。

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
- 共享毛玻璃预设默认应用于弹层、右键菜单、筛选导出/帮助菜单与批量条；在 `html` 或根容器设置 `data-table-kit-glass="off"` 可统一回退实色与实色阴影，弹层箭头同步回退。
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

### 滚动条与独立滚动视口

- **轻量横向代理条**：`TableScrollbar` 放在 `TableFooter` 顶部 `scrollbar` 槽位，根据 `.table-scroll` 的横向溢出显隐并双向同步 `scrollLeft`。它只处理横向；宿主需隐藏原始 `.table-scroll` 的原生横向滚动条（例如给滚动容器加自定义类并设置 `scrollbar-width: none` 与 `::-webkit-scrollbar { display: none }`），避免出现两条横向滚动条。
- **独立滚动视口**：需要表头吸顶、横向与右侧纵向滚动条常驻且不被吸底表尾/批量条遮挡时，使用 `.table-card.table-viewport-card` > `.table-scroll-frame` > `.table-scroll` 结构并挂载 `TableOverlayScrollbars`。组件提供 16px 横向/纵向槽、步进箭头、滑块拖动与无溢出满轨淡显，自动将横向槽挂到同卡片 `TableFooter` 的 `.table-footer-scrollbar` 槽位（无表尾时回退到滚动区下方一行），按表头/粘性列写入 inset，并将 `--table-scroll-max-height` 写入卡片；`.table-viewport-card .table-scroll` 会隐藏原生滚动条。
- **轨道显示开关**：两个组件均支持 `showTrack?: boolean`（默认 `true`）。`showTrack={false}` 时隐藏轨道底色、边框与两端步进箭头，仅保留滑块；`TableScrollbar` 保留原生滑块与占位高度，`TableOverlayScrollbars` 保留 16px 槽位与拖动/点击交互，避免布局跳动。
- 两种模式互斥，不要同时挂载 `TableScrollbar` 与 `TableOverlayScrollbars`；卡片视图不要渲染表格滚动条槽位。滚动条槽与箭头 `tabIndex={-1}`，键盘滚动仍由带 `tabIndex={0}` 与可访问名称的 `.table-scroll` 承担。

```tsx
<div className="table-card table-viewport-card">
  <div className="table-scroll-frame">
    <section ref={scrollRef} className="table-scroll" tabIndex={0} aria-label="条目列表，可横向滚动">
      <table className="data-table">...</table>
    </section>
    <TableOverlayScrollbars
      targetRef={scrollRef}
      horizontalLabel="横向滚动条目列表"
      verticalLabel="纵向滚动条目列表"
      showTrack={false}
    />
  </div>
  <TableFooter footerRef={footerRef} summary={summary} pagination={pagination} />
</div>
```

### 主要导出

- 表格：`ResizableColgroup`、`FillerHeaderCell`、`FillerBodyCell`、`ColumnResizer`、`TableFooter`、`TablePagination`、`TableScrollbar`、`TableOverlayScrollbars`
- 批量与视图：`BulkActionBar`、`BulkActionTrigger`、`SelectionScopeMenu`、`ViewModeToggle`、`CardDisplayModeToggle`、`CardListOptions`、`CardDetailPanel`
- 浮层与筛选：`AnchoredPopover`、`Dialog`、`FilterBottomSheet`、`FilterConditionsPanel`、`FilterConditionChips`、`ColumnFilterPopover`、`FilterGroupTabsPanel`、`ToolbarMoreSheet`、`RowContextMenu`、`RowActionBubble`、`DisplayPanel`
- Hooks 与工具：`useTablePreferences`、`useBulkMode`、`useColumnAutoFit`、`useColumnOrderDrag`、`useToolbarTier`、`useViewMode`、`useCardDisplayMode`、`useStickyFooterHeight`

组件只接收受控 props、插槽与回调；数据请求、URL 状态、权限、导出后端与业务字段留在宿主。完整用法、四档能力清单与可复制模板见 [table-kit 仓库](https://github.com/xuchaoxin1375/table-kit)。

### 许可

[MIT](./LICENSE)
