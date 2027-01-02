## 变更记录

### 0.4.0 — 2027-01-02

- `table-ui`：`TableFooter` 与 `TablePagination` 增加窄屏（≤640px）单行表尾：左侧摘要（新增 `compactSummary` 短摘要，省略时沿用 `summary` 并单行省略）+ 右侧上一页 / 页码入口 / 下一页；每页条数与页码跳转收进复用 `FilterBottomSheet` 的底部弹层，支持跳页校验、每页条数锚定气泡选项面板（列出预设并带“自定义…”条数输入，新增 `pageSize.allowCustom` 默认开启，`min`/`max` 限定范围，非法值内联提示）、Esc/遮罩关闭与关闭回焦，弹层内保留完整摘要；641px 起保持完整表尾，自定义分页插槽不触发单行收纳。
- `table-core`：新增 `routeTableViewportScroll`，计算独立滚动视口纵向滚动在页面与表格内部之间的分配。
- `table-ui`：独立滚动视口引入“表头未吸顶先滚页面”的纵向滚动规则（桌面滚轮与手机触摸）：表格顶边未到 `--topbar-h` 吸顶线前先滚动页面、逐渐露出更多表格高度，吸顶后滚动表格内部；内部到顶/底后继续带动页面，向上滚动先回滚表格再到顶后回退页面。触摸纵向由组件接管并保留惯性，横向触摸/滚轮保持原生表格内滚动与 `overscroll-behavior-x: contain`。示例工作台每页条数预设扩展为 5、10、20、25、50、100。
- 示例：工作台演示页将独立滚动视口、毛玻璃、滚动条轨道与选择列四项表格效果收进吸顶页眉的“效果配置”入口（左侧页面标题、右侧入口，毛玻璃开启时带模糊背景）；桌面使用锚定气泡、≤800px 使用底部弹层，效果项改为 `role="switch"` 语义化开关并显示当前值与禁用原因，打开面板时关闭其他演示浮层，跨断点自动收起并回焦入口。

### 0.3.2 — 2027-01-02

- `table-presets`：基础档起包含 `proxyScrollbar`，基础、查找与操作档默认挂载表尾 `TableScrollbar` 横向代理；工作台档继续使用 `TableOverlayScrollbars` 独立滚动视口。
- `table-ui`：`TableScrollbar` 与 `TableOverlayScrollbars` 新增 `showTrack`（默认 `true`）；关闭后隐藏轨道底色、边框与步进箭头，仅保留滑块，独立视口保留 16px 槽位占位。
- `table-ui`：修复共享毛玻璃预设被组件实色背景、边框与阴影覆盖的问题；新增 `data-table-kit-glass="off"` 总开关回退实色，保留无 `backdrop-filter`、减少透明与高对比回退。
- `table-core`：纵向滚动条几何新增 `computeVerticalScrollbarThumb` 与类型导出，保留 `computePageScrollbarThumb` 兼容别名；`computeTableScrollMaxHeight` 对非法 `bottomGap` 回退默认间距。
- `table-core`：新增 `SelectionColumnMode`（`reserved` / `on-demand`）、`shouldShowSelectionColumn` 与 `shouldShowInlineSelection`；`on-demand` 仅在批量态渲染 44px 选择列，默认态不保留空白列并启用首列内联复选框，`reserved` 始终保留占位并在非批量态也常驻显示表头/行复选框。
- `table-ui`：新增 `SelectionReveal` 首列内联选择复选框壳与 `.selection-reveal*` 共享样式：不占列宽，精确指针悬停行/表头、键盘聚焦或选中时显示复选框并仅把当前行（或表头）第一列内容局部右移 26px，列宽与其他行不动；宿主在 `.table-card` 标注 `data-selection-column="reserved"` 时表头/行复选框始终可见。`RowActionBubble` 新增 `.row-action-bubble-trigger` 共享触发器样式（按内容宽度收缩，气泡箭头紧贴名称内容右缘而非单元格右缘）。
- `table-ui`：新增 `useRowActionBubble` 共享 hook，封装名称悬停/聚焦快捷操作气泡的 150/180/160ms 延迟、键盘/触屏入口、右键菜单互斥与回焦；自动过滤分隔项并暴露 `triggerProps`、`bubbleNode` 与 `close`，宿主只传入动作、标签与业务回调。
- `table-ui`：`SplitButton` 下拉菜单改为打开后 portal 到 `body`，按触发按钮视口坐标 `fixed` 定位并自动上下翻转与水平夹取，补充共享毛玻璃箭头与入场原点/过渡，使用共享毛玻璃预设与统一回退；修复位于毛玻璃工具栏内时菜单被下方表格遮挡及点击打开后首项焦点未落在菜单项的问题。新增尾部箭头悬停约 150ms 自动展开、移入菜单保持、离开约 180ms 收起与点击/键盘固定语义（`hoverOpen` 默认 `true`），下拉箭头旋转与菜单 `popover-out` 退出过渡，悬停展开不抢焦点；新增共享 `useHoverOpenMenu` hook 供同类菜单式下拉按需启用悬停展开。
- `table-ui`：`AnchoredPopover` 补齐 `right`/`left`/`above` 放置的箭头定位、`transform-origin` 与入场偏移，修复 `RowActionBubble` 等侧向气泡箭头与生长原点错位。
- `table-ui`：`AnchoredPopover` 与 `useAnchoredPopover` 新增 `widthMode`（`fixed`/`content`）与 `minWidth`，`content` 按内容自然宽度收缩并夹在最小/最大宽度与视口边界内，测量时使用布局宽度避免入场缩放影响摆位；批量操作菜单、选择范围菜单、工具栏“更多”、名称操作气泡、操作上限提示、`SplitButton` 下拉与操作说明气泡改为内容自适应宽度。`BulkActionMenu` 摘要允许在动作项决定的宽度内换行，不再由摘要单独把菜单撑宽。
- `table-ui`：重做 `DisplayPanel` 内部：显示列改为单一列表，为每一列提供显示开关并显示已显示计数，不再拆分固定列/可选列分组；列顺序增加序号、固定/已隐藏徽标与带边框移动按钮；列宽分层展示名称与范围、当前宽度及“最适合”，顶部“全部自适应”复用共享按钮；底栏改为左侧恢复组与右侧主按钮“完成”，单行利用可用宽度；操作说明改为从信息按钮展开的锚定气泡（标题、页签徽标、关闭按钮与可滚动正文），Esc 与外部点击按气泡、面板逐层关闭。示例工作台将全部列列为可隐藏列，并同步收紧卡片简洁详情对隐藏列的过滤。
- 示例：修复基础表空白工具栏，补充四档典型场景、毛玻璃开关与滚动条轨道开关；去掉各档工具栏的白色/毛玻璃底板与内边距，控件直接落在页面底色上；操作表与工作台表的名称列新增悬停/聚焦操作气泡（复用 `useRowActionBubble`，动作与右键菜单同源并补充“勾选此条目/取消勾选此条目”）；默认每页条数改为 25 条；操作表与工作台表默认按需渲染选择列（批量态外不保留空白列，悬停行/表头时首列局部右移并临时显示复选框；批量态切为正式 44px 选择列），控制区提供“选择列：按需/常驻”切换；发布 GitHub Pages 在线示例与四档样张。

### 0.3.1 — 2027-01-02

- 通过 GitHub Actions Trusted Publishing 发布 0.3.1，验证 OIDC 发布流程与 provenance 生成；无功能变更。

### 0.3.0 — 2027-01-02

- 发布包名统一为 `table-kit-core`、`table-kit-ui`、`table-kit-presets`，补充 MIT 许可、包级 README、仓库元数据与公开 npm 发布配置。
- 样式补齐共享玻璃预设、`ToolbarMoreSheet`、`TableOverlayScrollbars` 与表尾滚动条槽位样式；默认令牌改为零优先级 `:where(:root)` 并补充 `data-theme="dark"` 深色令牌。
- 补齐通用原语：`ActionLimitButton`、`RowActionBubble`、`CardListOptions`、`CardDisplayModeToggle` 文案对齐、`CardDetailPanel` 字段/徽标/动作 API、`FilterConditionsPanel` 值提示与 `FilterConditionChips` 自定义摘要。
- `table-core` 条件筛选模型支持自定义操作符联合类型；`FilterConditionsPanel` 与 `FilterConditionChips` 透传该类型，兼容宿主仅使用部分操作符的 spec。
- 完善列宽自适应实现（骨架行、离屏克隆样式清理、`aria-labelledby` 清理）并补齐新增组件的包内样式。
- `CardDetailPanel` 支持 `fields`、`badges`、`actions` 与可选 `children`；示例宿主同步到新动作 API。

### 0.2.1 — 2027-01-01

- 新增 `ToolbarMoreSheet`、`RowContextMenu`、`DisplayPanel`、`Dialog`、筛选浮层与 `TableOverlayScrollbars` 等原语；新增滚动几何纯函数与 `0.2.1` 打包产物。

### 0.2.0 — 2027-01-01

- 补充批量浮条菜单上方展开、选择范围菜单与锚定气泡刷新能力，并更新打包产物。
