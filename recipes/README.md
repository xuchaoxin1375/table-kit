## 四档表格 recipes

本目录记录四档预设的页面级组装方式与宿主接线边界。稳定原语来自 `table-kit-ui`，能力清单来自 `table-kit-presets`；业务数据、URL 状态、权限、导出与字段配置由宿主提供。

在线示例：[四档表格演示](https://xuchaoxin1375.github.io/table-kit/)。

可复制模板文件：

| 模板 | 文件 | 说明 |
| --- | --- | --- |
| 共用外壳 | `recipes/shared/RecipeTableShell.tsx` | 表格语义、精确列宽、排序表头、填充列、吸底表尾与分页 |
| 基础表 | `recipes/basic/table-page.tsx` | 只读预览与摘要列表，按 `basic` 能力清单启用排序与列宽 |
| 查找表 | `recipes/lookup/table-page.tsx` | 基础表 + 搜索与单一筛选入口 |
| 操作表 | `recipes/action/table-page.tsx` | 查找表 + 批量模式、选择范围、工具栏分档与视图切换 |
| 工作台表 | `recipes/workbench/table-page.tsx` | 操作表 + 显示选项、条件层、双筛选与卡片详情面板 |

四档样张（1280×900，浅色主题与默认分页；交互以在线示例为准）：

| 档位 | 样张 |
| --- | --- |
| 基础表 | [![基础表：排序、列宽、分页与吸底表尾](https://xuchaoxin1375.github.io/table-kit/showcase/demo-basic.png)](https://xuchaoxin1375.github.io/table-kit/) |
| 查找表 | [![查找表：搜索与列头值筛](https://xuchaoxin1375.github.io/table-kit/showcase/demo-lookup.png)](https://xuchaoxin1375.github.io/table-kit/) |
| 操作表 | [![操作表：选择、批量条、粘性操作列与横向代理滚动条](https://xuchaoxin1375.github.io/table-kit/showcase/demo-action.png)](https://xuchaoxin1375.github.io/table-kit/) |
| 工作台表 | [![工作台表：显示选项、条件层、独立滚动视口与筛选导出](https://xuchaoxin1375.github.io/table-kit/showcase/demo-workbench.png)](https://xuchaoxin1375.github.io/table-kit/) |

使用方式：

- 新建项目或页面时先按任务选档，复制 `recipes/shared/` 与对应档位目录，再替换业务列、字段、查询、动作与样式令牌。
- 模板包通过 `pnpm --filter table-kit-recipes typecheck` 验证类型；完整可运行参考查看 `apps/workbench/src/demo/App.tsx`，只参考接线方式，不复制演示数据与档位切换壳。
- 复制后由项目维护；包升级时按变更记录与版本标记对照替换点，不自动覆盖项目文件。

### 公共宿主契约

| 关注点 | 宿主提供 | 套件提供 |
| --- | --- | --- |
| 数据与查询 | 行数据、分页结果、加载/错误/空状态、筛选与排序参数 | 表格渲染、状态展示、受控交互与分页器 |
| 选择与批量 | 选择集合、范围快照、确认弹窗、请求与失败恢复 | 选择列协议、选择范围菜单、批量浮条与动作菜单 |
| 偏好与布局 | 存储键、默认列宽、对象名词与文案 | 列宽几何、偏好控制器、显示选项、卡片视图切换 |
| 主题与图标 | 语义令牌映射、`data-table-kit-glass="off"` 毛玻璃总开关、可选 `IconProvider` 图标适配器 | 组件样式、共享毛玻璃预设与自动回退 |
| 验收 | 项目检查、真实入口走查与未执行项记录 | 能力清单、组件行为测试与示例宿主 |

### 基础表 `basic`

适用任务：只读预览、摘要列表、数据量受控的轻量页；典型场景为只读资产清单、巡检结果摘要、周报快照。

- 默认能力：`sorting`、`columnResize`、`pagination`、`stickyFooter`、`tableStates`、`horizontalScroll`、`proxyScrollbar`。
- 组合原语：`ResizableColgroup`、`ColumnResizer`、`FillerHeaderCell`、`FillerBodyCell`、`TableFooter` 顶部滚动条槽位、`TablePagination`、`TableScrollbar`。
- 不实例化：选择列、批量状态、批量浮条、显示选项、列顺序拖动、筛选浮层、右键菜单、导出、独立滚动视口。
- 宿主接线：行数据与稳定 ID、排序列配置与 `aria-sort`、列宽偏好存储键、分页状态与回调、隐藏原生横向滚动条并按需传入 `showTrack`；窄屏表尾可传 `compactSummary` 短摘要（省略时沿用 `summary` 并单行省略，完整摘要仍显示在分页弹层），每页条数预设放在 `pageSize.options`，自定义输入可用 `allowCustom`/`min`/`max` 控制。

```tsx
import { resolveTablePreset } from "table-kit-presets";
import { tableMinWidth } from "table-kit-core";
import { ColumnResizer, FillerBodyCell, FillerHeaderCell, ResizableColgroup } from "table-kit-ui";

const { capabilities } = resolveTablePreset("basic");

<table className="data-table" style={{ minWidth: tableMinWidth(columns, widths, 0) }}>
  <ResizableColgroup columns={columns} widths={widths} />
  <thead>
    <tr>
      {columns.map((column) => (
        <th key={column.key} scope="col" aria-sort={sortFor(column)}>
          {column.label}
          <ColumnResizer {...resizerProps(column)} />
        </th>
      ))}
      <FillerHeaderCell />
    </tr>
  </thead>
  <tbody>{/* 行单元格 */}</tbody>
</table>
```

替换点：列配置、行渲染、排序与分页回调；关闭排序或列宽时在设计说明写明理由。

### 查找表 `lookup`

适用任务：日常管理列表，以搜索与浏览为主；典型场景为日常管理列表、按状态或服务商快速定位。

- 在基础表上增加 `search` 与 `columnFilter`（列头值筛，Excel 轻量版）。
- 组合原语：基础表原语 + `ColumnFilterPopover`、`FilterOptionList`、`FilterOptionRow`、`FilterPopoverFooter`、`FilterBottomSheet`、`FilterGroupTabsPanel`、`Chip`。
- 宿主接线：单一筛选状态源、字段 spec 与选项计数、URL 查询参数、生效 chips 与清除入口。
- 约束：不把筛选字段摊成工具栏或表头常驻下拉；同一筛选维度只保留一个状态源。

```tsx
import { resolveTablePreset } from "table-kit-presets";
import { ColumnFilterPopover, FilterConditionChips } from "table-kit-ui";

const { capabilities } = resolveTablePreset("lookup");

<FilterConditionChips state={filterState} spec={filterSpec} onRemove={removeCondition} onClearAll={clearAll} />
<ColumnFilterPopover
  fieldKey="status"
  narrow={isNarrow}
  options={statusOptions}
  selected={selectedStatuses}
  onSelectionChange={setSelectedStatuses}
  entityNoun="条目"
  {...popoverProps}
/>
```

替换点：字段 spec、选项来源与计数、筛选参数同步、窄屏抽屉断点。

### 操作表 `action`

适用任务：需要批量变更、导出或审核的列表；典型场景为批量变更与审核、值班处理队列、按筛选导出。

- 在查找表上增加 `selection`、`bulkMode`、`bulkSelectionScope`、`rowActions`、`export`、`toolbarTiers`、`viewMode`、`cardDisplayMode`、`cardDetailPanel`、`rowContextMenu`。
- 组合原语：查找表原语 + `BulkActionTrigger`、`BulkActionBar`、`ActionLimitButton`、`SelectionScopeTrigger`、`SelectionScopeMenu`、`SelectionReveal`、`ViewModeToggle`、`CardDisplayModeToggle`、`CardListOptions`、`ToolbarMoreSheet`、`RowContextMenu`、`RowActionBubble`、`CardDetailPanel`，以及 `useBulkMode`、`useRowActionBubble`、`useTablePreferences`、`useStickyFooterHeight`、`useToolbarTier`、`useViewMode`、`useCardDisplayMode`。
- 宿主接线：选择集合与筛选内/外汇总、作用域动作、批量动作与确认、部分失败重试、卡片视图等价入口、表格卡片 `data-bulk-mode` 与 `--sticky-footer-height`；名称列通过 `useRowActionBubble` 在悬停/聚焦时弹出右侧纵向 `RowActionBubble`，动作与右键菜单同源并支持键盘/触屏入口，触发按钮使用 `.row-action-bubble-trigger`（按内容宽度收缩，气泡箭头紧贴名称右缘）。
- 选择列配置：通过 `shouldShowSelectionColumn({ mode, batchActive })` 决定是否渲染 44px `.col-check`，通过 `shouldShowInlineSelection({ mode, batchActive })` 决定是否在首列挂载 `SelectionReveal`；在 `.table-card` 设置 `data-selection-column={mode}`。`on-demand`（示例默认）仅批量态显示选择列、默认态不保留空白列，悬停行/表头或聚焦时显示首列内联复选框并局部右移当前行首列内容；`reserved` 始终保留占位并常驻显示表头/行复选框。渲染/省略选择列时同步调整 `leadingWidth`、`tableMinWidth` 与表头/表体 `col-check` 单元格。
- 约束：桌面批量条优先单行展示全部动作，放不下时收进浮条内“更多”菜单；窄屏保持紧凑摘要与 44px“操作”按钮；选择范围与收起保持可见；悬停气泡只作辅助入口，不替代点击、键盘与触屏路径。

```tsx
import { resolveTablePreset } from "table-kit-presets";
import { shouldShowInlineSelection, shouldShowSelectionColumn, summarizeSelection } from "table-kit-core";
import {
  BulkActionBar,
  BulkActionTrigger,
  SelectionReveal,
  SelectionScopeMenu,
  SelectionScopeTrigger,
  useRowActionBubble,
} from "table-kit-ui";

const { capabilities } = resolveTablePreset("action");
const summary = summarizeSelection(selectedIds, filteredIds);
const selectionColumnMode = "on-demand"; // 或 "reserved" 常驻显示复选框
const showColumn = shouldShowSelectionColumn({ mode: selectionColumnMode, batchActive });
const showInline = shouldShowInlineSelection({ mode: selectionColumnMode, batchActive });
const bubble = useRowActionBubble({
  items: rowActions,
  getKey: (row) => row.id,
  getLabel: (row) => row.name,
  hint: "点击打开详情，选择快捷操作",
  visibleKeys: rows.map((row) => row.id),
  onRowClick: openDetail,
});

{/* 名称列触发器；showInline 时把首列内容包进 SelectionReveal，批量态则渲染正式 .col-check 列 */}
<button className="row-action-bubble-trigger" type="button" {...bubble.triggerProps(row)}>
  {row.name}
</button>
{showInline && columnIndex === 0 ? (
  <SelectionReveal kind="row" checked={selected} label={`选择 ${row.name}`} onChange={() => toggleRow(row)}>
    {cell}
  </SelectionReveal>
) : cell}
{bubble.bubbleNode}

<div
  className="table-card"
  data-bulk-mode={bulkMode.batchActive ? "true" : "false"}
  data-selection-column={selectionColumnMode}
>
  <BulkActionTrigger
    expanded={bulkMode.batchActive}
    onClick={() => bulkMode.open("inline")}
    {...triggerProps}
  />
  {bulkMode.batchActive ? (
    <BulkActionBar
      countText={`已选 ${summary.total} 个条目`}
      subParts={summary.outside > 0 ? [`当前筛选内 ${summary.inFilter} 个 · 筛选外 ${summary.outside} 个`] : []}
      actions={bulkMenuActions}
      desktopActions={desktopActions}
      guideMode={bulkMode.guideMode}
      onCollapse={bulkMode.collapse}
      selectionScope={<SelectionScopeTrigger open={scopeOpen} onClick={toggleScope} {...scopeProps} />}
      onOpenSelectionScope={openScope}
      {...barProps}
    />
  ) : null}
</div>
```

替换点：批量动作集与权限、上限与禁用原因、确认与失败恢复、卡片字段与详情面板、导出格式与文件名前缀。

### 工作台表 `workbench`

适用任务：列多、操作密集、需要列偏好、条件筛选与完整导出路径的宽表；典型场景为多列宽表治理、运营对账、组合条件筛选与导出。

- 在操作表上增加 `displayPanel`、`columnOrder`、`conditionFilter`、`dualFilter`、`filterExportMenu`、`filterGroupTabs`、`overlayScrollbars`。
- 组合原语：操作表原语 + `DisplayPanel`、`useColumnOrderDrag`、`useColumnAutoFit`、`FilterConditionsPanel`、`FilterConditionChips`、`FilterGroupTabsPanel`、`FilterExportMenu`、`TableOverlayScrollbars`、`TableFooter` 顶部滚动条槽位（`TableScrollbar` 用于未启用独立视口时的横向代理条）。
- 宿主接线：显示列/列顺序/列宽偏好、列头拖拽与显示选项共享同一 `columnOrder`、条件层草稿/应用与 chips 同步、双入口 AND 与同字段重叠说明、导出计数与筛选结果回调、独立滚动视口与吸底表尾避让。
- 约束：条件层与列头值筛共用 URL/查询状态；筛选导出与动作作用域一致；列宽自适应禁用原因由宿主传入。
- 滚动条：启用 `overlayScrollbars` 时使用 `TableOverlayScrollbars` 与 `.table-card.table-viewport-card` > `.table-scroll-frame` > `.table-scroll` 结构，横向槽自动挂入 `TableFooter` 槽位、纵向槽占右侧独立列；纵向滚动在表头到达 `--topbar-h` 吸顶线前先带动页面、吸顶后滚动表格内部，内部到顶/底后继续带动页面；不要同时挂载 `TableScrollbar`。基础、查找与操作档使用表尾 `TableScrollbar` 轻量横向代理，并由宿主隐藏原生横向滚动条；两者均支持 `showTrack={false}` 隐藏轨道底色、边框与两端箭头，仅保留滑块。

```tsx
import { resolveTablePreset } from "table-kit-presets";
import { DisplayPanel, FilterConditionsPanel, FilterConditionChips, TableFooter, TableOverlayScrollbars } from "table-kit-ui";

const { capabilities } = resolveTablePreset("workbench");
const scrollRef = useRef<HTMLElement>(null);

<DisplayPanel
  open={displayOpen}
  prefs={prefs}
  columns={columns}
  optionalColumns={optionalColumns}
  fit={fit}
  fitUnavailableReason={fitUnavailableReason}
  {...panelProps}
/>
<FilterConditionsPanel
  open={conditionOpen}
  spec={conditionSpec}
  draft={conditionDraft}
  onApply={applyConditions}
  onClearAll={clearConditions}
  {...conditionProps}
/>
<FilterConditionChips state={conditionState} spec={conditionSpec} onEdit={editCondition} onRemove={removeCondition} onClearAll={clearConditions} />
<div className="table-card table-viewport-card">
  <div className="table-scroll-frame">
    <section ref={scrollRef} className="table-scroll" tabIndex={0} aria-label="条目列表，可横向滚动">
      {/* 表格内容 */}
    </section>
    <TableOverlayScrollbars
      targetRef={scrollRef}
      horizontalLabel="横向滚动条目列表"
      verticalLabel="纵向滚动条目列表"
    />
  </div>
  <TableFooter summary={rangeSummary} pagination={pagination} />
</div>
```

替换点：条件字段 spec、双入口分工与重叠提示、列宽自适应测量、独立滚动视口高度预算、导出菜单与后端。

### 验收与升级

- 每档只验收已启用能力；基础表验收吸底表尾与横向代理滚动条，操作表与工作台表验收作用域、批量与筛选一致性，工作台另验收独立滚动视口；`showTrack={false}` 时验证轨道/箭头隐藏、滑块仍可拖点且布局不跳动。
- 完整验收项见 `packages/table-presets` 的能力清单与 `packages/table-ui` 的组件测试。
- recipe 顶部建议记录生成时的 `table-kit-*` 版本与来源提交；升级前阅读变更记录并对照替换点，避免直接覆盖项目业务代码。
