## table-kit-ui

[English](./README.md) | 简体中文

面向 React 19 + TypeScript 的表格原语、浮层、筛选与语义样式包。

[在线示例：四档表格演示](https://xuchaoxin1375.github.io/table-kit/)

### 安装

仅使用 UI 原语：

```bash
pnpm add table-kit-ui react@19 react-dom@19
```

同时使用四档预设时再安装 `table-kit-presets`（命令以 pnpm 为例，`npm install` 使用相同包名）：

```bash
pnpm add table-kit-presets
```

`react` 与 `react-dom` 是 peerDependencies，由宿主提供；`table-kit-core` 会作为依赖自动安装，若代码直接导入它，请显式安装同版本的 `table-kit-core`。当前只提供 ESM 构建，请使用支持 `exports` 的打包器与 TypeScript `moduleResolution: "bundler"` 或 `"nodeNext"`。

### 快速开始

```tsx
import { BulkActionBar, ResizableColgroup, TableFooter } from "table-kit-ui";
import "table-kit-ui/styles.css";
```

最小分页表尾示例：

```tsx
import { useState } from "react";
import { TableFooter, TablePagination } from "table-kit-ui";
import "table-kit-ui/styles.css";

export function PagedFooter() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, 100);

  return (
    <TableFooter
      summary={`第 ${start}–${end} 条，共 100 条`}
      compactSummary={`${start}–${end} / 100`}
      pageSize={{ value: pageSize, options: [10, 20, 50], onChange: setPageSize }}
      pagination={
        <TablePagination
          page={page}
          totalPages={5}
          label="条目分页"
          onPageChange={setPage}
        />
      }
      sticky={false}
    />
  );
}
```

可从根入口以及 `table-kit-ui/table`、`table-kit-ui/overlays`、`table-kit-ui/filters`、`table-kit-ui/ui`、`table-kit-ui/hooks` 子路径按需导入。

### 样式与主题

- 样式入口：`table-kit-ui/styles.css`，包含组件样式、共享毛玻璃预设，以及无 `backdrop-filter`、减少透明、高对比回退。
- 共享毛玻璃预设默认应用于弹层、右键菜单、筛选导出与帮助菜单、批量条。
- 在 `html` 或根容器设置 `data-table-kit-glass="off"` 可统一回退为实色表面与实色阴影，弹层箭头同步回退。
- 默认令牌位于零优先级 `:where(:root)`，宿主可以在自己的样式中覆盖 `--c-*`、`--glass-*` 等语义变量。
- 深色令牌通过 `:where(:root[data-theme="dark"])` 提供；在 `<html>` 上设置 `data-theme="dark"` 即可启用，也可以映射到宿主主题令牌。
- 包内样式包含少量基础排版与表格类名契约；宿主只需引入一次，不要复制组件样式。

### 菜单、气泡与显示选项

#### SplitButton

- 尾部箭头默认在悬停约 150ms 后自动展开菜单，带箭头旋转与菜单入场/退出过渡。
- 移入菜单保持展开；离开触发区与菜单后约 180ms 收起。
- 点击或键盘展开会固定菜单。悬停展开不抢焦点，触屏不触发悬停。
- 传入 `hoverOpen={false}` 可关闭悬停展开。

#### 悬停展开菜单

- `useHoverOpenMenu` 提供触发区与菜单的 `pointerEnter`/`pointerLeave`、`menuFocus`、`promoteHoverToPinned`、`markPinned`、`reset` 与 `isHoverOpen`。
- 支持自定义延迟与 `canOpen`/`canClose` 校验。
- 筛选、显示选项等表单面板默认不启用悬停自动打开。

#### Portal 下拉菜单

- SplitButton 菜单打开后 portal 到 `body`，按触发按钮视口坐标 `fixed` 定位。
- 自动上下翻转与水平夹取，并使用共享毛玻璃预设、玻璃箭头与入场/退出过渡。
- 不会被祖先毛玻璃层叠上下文或下方表格遮挡。

#### AnchoredPopover

- `data-placement`（`below`、`above`、`right`、`left`）设置箭头位置、`transform-origin` 与入场偏移。
- 侧向气泡（如 `RowActionBubble`）从指向触发元素的箭头一侧展开。
- `AnchoredPopover` 与 `useAnchoredPopover` 支持 `widthMode`（默认 `fixed`，`content` 为内容自适应）与 `minWidth`。
- `content` 模式使用 `fit-content` 随内容收缩/增长，并夹在最小/最大宽度与视口内。
- 按布局宽度测量，避免入场缩放影响摆位。
- `BulkActionMenu`、`SelectionScopeMenu`、`ToolbarMoreSheet`、`RowActionBubble`、`ActionLimitButton` 气泡与 `SplitButton` 下拉默认按内容自适应。
- `BulkActionMenu` 摘要允许在动作项决定的宽度内换行。

#### DisplayPanel

- 使用内容夹取宽度并保持三页签宽度稳定。
- 显示列以单一列表为每一列提供显示开关并显示已显示计数；宿主将全部列列入 `optionalColumns` 即可全部可隐藏。
- 未列入或标记 `required` 的列保持勾选并禁用。
- 列顺序以序号与固定/隐藏徽标配合带边框移动按钮；列宽展示范围与当前宽度。
- 底栏为左侧恢复组与右侧主按钮“完成”。
- 操作说明通过信息按钮的气泡展开，支持 `Esc`、关闭按钮与逐层外部点击关闭。

### 选择列与行操作

#### 按需与常驻选择列

- 用 `shouldShowInlineSelection({ mode, batchActive })` 判断是否在首列挂载 `SelectionReveal`（表头 `kind="page"`、行 `kind="row"`）。
- 批量态用 `shouldShowSelectionColumn({ mode, batchActive })` 渲染 44px `.col-check`。
- `SelectionReveal` 不占列宽；共享样式在精确指针悬停行/表头、键盘聚焦或选中时显示复选框。
- 只将当前行或表头第一列内容局部右移，列宽与其他行不变；`prefers-reduced-motion` 下动画降级。
- 宿主在 `.table-card` 设置 `data-selection-column={mode}`：`reserved` 常驻保留 44px 列并始终显示表头/行复选框（禁用项保持降透明度），`on-demand` 使用首列内联 `SelectionReveal`。

#### 名称悬停气泡

- `useRowActionBubble` 悬停 150ms 后打开，移入/移出缓冲 180ms，失焦缓冲 160ms。
- 统一处理键盘聚焦与 Arrow 键入口、触屏点按、右键菜单互斥、动作选择后回焦与可见行变化收起。
- 返回 `triggerProps`、`bubbleNode`、`isOpen` 与 `close`。
- 触发按钮使用 `.row-action-bubble-trigger` 按内容宽度收缩；气泡锚在名称内容右缘而不是整格宽度。
- 气泡复用 `RowActionBubble` 与动作项模板。

### 表尾与分页

- `TableFooter` 组合摘要、每页条数与 `TablePagination`。
- 640px 及以下自动收为单行：紧凑摘要 + 上一页 / 页码入口 / 下一页。
- `compactSummary` 提供短摘要；省略时沿用 `summary`，过长时单行省略，完整摘要仍显示在弹层。
- 页码入口与每页条数进入基于 `FilterBottomSheet` 的底部弹层；跳页输入校验页码。
- 每页条数打开弹层内的锚定气泡选项面板，列出 `pageSize.options` 预设并标出当前项，宽度跟随触发按钮并夹在弹层边界内。
- 空间不足时选项面板上翻，选项溢出时可滚动。“自定义…”项展开数字输入与应用按钮；当前值不在预设中时显示为自定义项。
- `pageSize.allowCustom`（默认 `true`）开关自定义输入；`pageSize.min`（默认 `1`）与 `pageSize.max`（可选）限定范围。
- 非法值内联提示并保留输入焦点。`Esc` 先关闭气泡再关闭弹层，包含遮罩关闭与关闭后焦点回退。
- 641px 及以上恢复完整表尾；`TableFooter` 通过内部上下文向 `TablePagination` 提供摘要与每页条数。
- 自定义分页插槽不触发单行收纳。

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

#### TableScrollbar

- 将 `TableScrollbar` 放在 `TableFooter` 顶部 `scrollbar` 槽位。
- 根据 `.table-scroll` 的横向溢出显隐，并双向同步 `scrollLeft`。
- 只处理横向滚动；宿主需隐藏原始 `.table-scroll` 的原生横向滚动条，避免出现两条横向滚动条。
- 例如给滚动容器设置 `scrollbar-width: none` 与 `::-webkit-scrollbar { display: none }`。

#### TableOverlayScrollbars

- 使用 `.table-card.table-viewport-card` > `.table-scroll-frame` > `.table-scroll` 结构并挂载 `TableOverlayScrollbars`，获得表头吸顶与横向、纵向常驻滚动条。
- 组件提供 16px 横向/纵向槽、步进箭头、滑块拖动与无溢出满轨淡显。
- 自动将横向槽挂到同卡片 `TableFooter` 的 `.table-footer-scrollbar` 槽位；无表尾时回退到滚动区下方一行。
- 按表头/粘性列写入 inset，并将 `--table-scroll-max-height` 写入卡片；`.table-viewport-card .table-scroll` 会隐藏原生滚动条。

#### 纵向滚动衔接

- 独立滚动视口的纵向采用“表头未吸顶先滚页面”的归属规则，桌面滚轮与手机触摸一致。
- 滚动区顶边未到达 `--topbar-h` 吸顶线前，先把纵向滚动增量交给页面，让表格随页面上移并露出更多高度。
- 到达吸顶线后由表格内部滚动消费；内部滚到顶或底后，剩余增量继续带动页面。
- 向上滚动时先回滚表格内部，到顶后再带动页面回退。
- 触摸纵向滚动由组件接管并保留惯性（`touch-action: pan-x pinch-zoom`）；横向触摸/滚轮与 `overscroll-behavior-x: contain` 保持原生表格内滚动。

#### 共同行为

- 两个组件均支持 `showTrack?: boolean`（默认 `true`）。`showTrack={false}` 时隐藏轨道底色、边框与两端步进箭头，仅保留滑块。
- `TableScrollbar` 保留原生滑块与占位高度；`TableOverlayScrollbars` 保留 16px 槽位与拖动/点击交互，避免布局跳动。
- 两种模式互斥，不要同时挂载 `TableScrollbar` 与 `TableOverlayScrollbars`；卡片视图不要渲染表格滚动条槽位。
- 滚动条槽与箭头 `tabIndex={-1}`；键盘滚动仍由带 `tabIndex={0}` 与可访问名称的 `.table-scroll` 承担。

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

| 分类 | 导出 |
| --- | --- |
| 表格 | `ResizableColgroup`, `FillerHeaderCell`, `FillerBodyCell`, `ColumnResizer`, `TableFooter`, `TablePagination`, `TableScrollbar`, `TableOverlayScrollbars`, `SelectionReveal` |
| 批量与视图 | `BulkActionBar`, `BulkActionTrigger`, `SelectionScopeMenu`, `ViewModeToggle`, `CardDisplayModeToggle`, `CardListOptions`, `CardDetailPanel` |
| 浮层与筛选 | `AnchoredPopover`, `Dialog`, `FilterBottomSheet`, `FilterConditionsPanel`, `FilterConditionChips`, `ColumnFilterPopover`, `FilterGroupTabsPanel`, `ToolbarMoreSheet`, `RowContextMenu`, `RowActionBubble`, `DisplayPanel` |
| Hooks 与工具 | `useTablePreferences`, `useBulkMode`, `useColumnAutoFit`, `useColumnOrderDrag`, `useHoverOpenMenu`, `useRowActionBubble`, `useToolbarTier`, `useViewMode`, `useCardDisplayMode`, `useStickyFooterHeight` |

组件只接收受控 props、插槽与回调；数据请求、URL 状态、权限、导出后端与业务字段留在宿主。完整 props、类型与默认值以包内 `dist/**/*.d.ts` 为准；四档能力清单、页面级组装模板与交互说明见[四档表格 recipes](https://github.com/xuchaoxin1375/table-kit/blob/main/recipes/README.md) 与[设计说明](https://github.com/xuchaoxin1375/table-kit/blob/main/docs/design/architecture.md)。

### 相关包

- [`table-kit-core`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-core/README.md)——纯 TypeScript 逻辑与类型
- [`table-kit-presets`](https://github.com/xuchaoxin1375/table-kit/blob/main/packages/table-presets/README.md)——四档表格能力预设

### 许可

[MIT](./LICENSE)
