## 表格组件库与四档预设设计

- 状态：Accepted
- 日期：2027-01-01
- 技术基线：React 19 + TypeScript，层叠样式表(CSS)自定义属性主题；pnpm workspace
- 参考：[Kumo Design skill](https://kumo-ui.com/skill/)、[Kumo Installation](https://kumo-ui.com/installation)、[cloudflare/kumo](https://github.com/cloudflare/kumo)

### 目标与范围

多个 React 19 + TypeScript 项目需要复用同一套表格交互、样式与能力约定。直接复制实现会持续产生漂移，做成单个全功能表格组件又会让业务状态、样式与 props 过度耦合。

`table-kit` 提供一套可版本化复用的共享表格套件：

- 以单一源码真源提供纯逻辑、界面组件、四档预设与宿主接线模板，供多个 React 19 + TypeScript 项目按版本消费。
- 把纯逻辑、界面组件、能力清单与宿主业务边界分开，避免业务状态进入共享包。
- 以能力清单和可复制 recipe 表达“基础表 / 查找表 / 操作表 / 工作台表”，不维护四套重复实现。
- 参考 Kumo 的混合分发模式：稳定组件走包，页面级组合走可复制 recipe，并配套精简、可执行的设计规则。
- 保持表格的文档对象模型(DOM)语义、无障碍富互联网应用(ARIA)属性、视觉与验收口径稳定。

### 非目标

- 不建设覆盖按钮、表单、导航等所有控件的完整设计系统。
- 不把表格交互重写到 Kumo、Base UI 或 Tailwind；样式以 CSS 自定义属性与既有类名契约为准。
- 不把数据请求、统一资源定位符(URL)查询状态、权限、业务字段、导出后端、对象名词写进共享组件。
- 不自建命令行界面(Command Line Interface, CLI)、文档站或私有 registry；先交付包与 recipe 目录，确有需要再补。`apps/workbench` 只作为静态示例宿主部署到 GitHub Pages，不扩展为文档站、组件 playground 或带后端的演示服务。

### 设计原则

- **单一真源**：同一套原语只维护一份实现，修复、测试与可访问性改进通过包版本进入各项目。
- **边界清晰**：演示宿主与组件源码分离，业务项目只复用包原语或 recipe，不把示例业务数据带入项目。
- **预设可组合**：四档能力由一份清单与继承关系表达，新项目按档位装配组件，不手工挑选平行实现。
- **稳定版本面**：每个包有独立入口、子路径导出、类型声明与版本变更记录，升级影响可判断。

### 目标结构

```mermaid
flowchart LR
  core["table-core<br/>纯 TypeScript 逻辑与类型"]
  ui["table-ui<br/>React 组件与样式"]
  presets["table-presets<br/>能力清单与 recipes"]
  apps["项目应用<br/>React 19 宿主"]
  rules["设计规则<br/>约束与验收"]
  ui --> core
  presets --> ui
  apps --> presets
  apps --> ui
  rules -.约束与检查.-> apps
```

依赖只能从上层指向下层：`table-ui` 依赖 `table-core`，`table-presets` 依赖 `table-ui` 与 `table-core`，项目应用消费包与 recipe；设计规则约束项目实现与验收，不承载运行时依赖。

| 包或目录 | 职责 | 包含 | 不包含 |
| --- | --- | --- | --- |
| `packages/table-core` | 纯 TypeScript 逻辑与共享类型，零 React、零 CSS | 选择集合运算与作用域汇总、批量模式状态、分页、列宽几何、偏好迁移、筛选条件模型与选项工具、工具栏分档、气泡定位、能力清单类型 | DOM 操作、React hook、样式、业务字段 |
| `packages/table-ui` | 受控 React 组件、必要 DOM hook 与样式 | 表格原语、列宽把手、表尾与分页、批量浮条与选择范围菜单、筛选面板与底部抽屉、锚定气泡、右键菜单、显示选项、卡片视图与详情面板、主题令牌与组件 CSS | 数据请求、路由与 URL 状态、权限、导出后端、示例数据 |
| `packages/table-presets` | 四档能力清单、默认接线辅助与 recipe 元数据 | `TABLE_PRESETS`、能力解析函数、每档所需组件与验收项、可选默认组合 hook | 另一套组件实现、业务页面 |
| `apps/workbench` | 可运行示例与在线演示宿主 | 演示数据、四档切换、组件用法、视觉回归样张与 GitHub Pages 部署 | 被业务项目直接复制的示例数据与档位开关 |
| `recipes/` | 页面级可复制组装模板 | `basic`、`lookup`、`action`、`workbench` 四份宿主接线模板，版本标记与替换点说明 | 自动覆盖项目已有文件、业务逻辑 |

#### 示例部署

`apps/workbench` 是纯静态演示宿主，不包含数据请求、认证或后端。`.github/workflows/deploy-demo.yml` 在 `main` 的示例或包源码变化时构建并部署到 GitHub Pages，入口为 [四档表格演示](https://xuchaoxin1375.github.io/table-kit/)；构建时按 `actions/configure-pages` 输出的 base 路径写入资源前缀。该流水线只发布演示页面，不发布 `recipes/`、设计文档或 npm 包。

### 包边界与公开接口

#### table-core

- 只导出纯函数、常量与类型，保持既有算法语义稳定。
- 包含模块：`selection.ts`、`selection-column.ts`、`bulk-mode.ts`、`pagination.ts`、`table-geometry.ts`、`table-preferences.ts`、`filter-condition-model.ts`、`filter-conditions.ts`、`filter-option-utils.ts`、`filter-selection.ts`、`filter-export.ts`、`filter-values.ts`、`toolbar-tier.ts`、`toolbar-overflow.ts`、`popover-position.ts`、`context-menu.ts`。
- 不把业务专属的筛选配置、URL 参数解析、逗号分隔值(Comma-Separated Values, CSV)列定义或持久化键带入核心包；存储键、导出前缀与对象名词由宿主传入。

#### table-ui

- 组件以受控 props、回调和插槽为主；复合组件优先于单个“全功能表格”组件。
- 包含原语：`TableParts`、`ColumnResizer`、`column-fit`/`useColumnAutoFit`、`TableFooter`、`TablePagination`、`TableScrollbar`、`TableOverlayScrollbars`、`SelectionReveal`、`AnchoredPopover` 与 `useAnchoredPopover`、`SplitButton` 与 `useHoverOpenMenu`、`RowContextMenu`、`RowActionBubble` 与 `useRowActionBubble`、`BulkActionBar`、`SelectionScopeMenu`、`DisplayPanel`、`ToolbarMoreSheet`、`ViewModeToggle`、`CardDisplayModeToggle`、`CardListOptions`、`CardDetailPanel`、`FilterConditionsPanel`、`FilterConditionChips`、`FilterBottomSheet`、`FilterGroupTabsPanel`、`ColumnFilterPopover` 及相关子组件。
- 图标通过适配器或注入组件提供，默认适配器只作示例，不强制宿主使用同一图标库。
- 需要宿主决定的文案、对象名词、禁用原因、宽度范围、存储键与回调全部显式传入，不读全局业务 store。
- 包以 ECMAScript 模块(ECMAScript Modules, ESM)与子路径导出为主，按能力分组导出，例如 `table-kit-ui/table`、`table-kit-ui/overlays`、`table-kit-ui/filters`、`table-kit-ui/ui`、`table-kit-ui/hooks`、`table-kit-ui/styles.css`。
- `react` 与 `react-dom` 作为 peerDependencies；构建产物带类型声明，支持 tree-shaking。

#### 样式与令牌

- 以语义 CSS 自定义属性作为主题契约，包内提供默认浅色与深色值，宿主可映射到现有 `--c-*`、Kumo 或其他设计令牌。
- 类名与 DOM 契约保持稳定；新增组件使用明确的包内前缀，现有类名冲突通过只引入一套表格样式与 CSS 级联层控制。
- 样式随包提供单一入口，包含组件样式、玻璃预设与无 `backdrop-filter`、减少透明、高对比回退；宿主不得再复制一份组件 CSS。
- 共享毛玻璃预设（`.glass-panel`、`.glass-dock`、`.glass-panel-arrow`）默认作用于弹层、右键菜单、筛选导出/帮助菜单与批量条；预设层叠放在组件基础样式之后，避免被实色背景、边框与阴影覆盖。宿主在 `html` 或根容器设置 `data-table-kit-glass="off"` 可统一回退实色与实色阴影。
- `SplitButton` 下拉菜单打开后 portal 到 `body`，按触发按钮视口坐标 `fixed` 定位并自动上下翻转与水平夹取，挂共享毛玻璃预设、玻璃箭头与入场/退出过渡，避免位于毛玻璃容器内时被下方表格遮挡。默认仅悬停尾部箭头按钮约 150ms 后自动展开（`hoverOpen={false}` 可关闭），移入菜单保持展开、离开触发区与菜单约 180ms 后收起；悬停展开不抢焦点，点击/键盘/菜单聚焦会转为固定展开，触屏不触发悬停。`useHoverOpenMenu` 抽离同套悬停延迟、展开来源与互斥清理逻辑，供同类菜单式下拉按需启用；筛选与显示选项等表单面板不默认悬停自动打开。
- 锚定气泡按 `data-placement` 设置箭头位置、`transform-origin` 与入场偏移；`right`/`left` 侧向气泡从指向触发元素的箭头一侧展开，避免生长原点落在面板中心。`AnchoredPopover`/`useAnchoredPopover` 的 `widthMode="content"` 以 `fit-content` 加 `minWidth`/`maxWidth` 夹取；测量前先移出旧定位且读取布局宽度而非缩放后的视觉矩形，避免入场 `scale` 动画或临时滚动条影响摆位；内容尺寸变化由面板 `ResizeObserver` 重新测量。批量操作菜单、选择范围菜单、工具栏“更多”、名称操作气泡、`SplitButton` 下拉与操作说明气泡统一采用内容自适应宽度，不再固定拉到 360/320/244px；`BulkActionMenu` 摘要通过 `contain: inline-size` 与可换行排版，让宽度由动作项决定。
- `DisplayPanel` 内部保持三页签契约：显示列以单一列表为每一列提供说明性复选框并显示已显示计数，不再拆分固定列/可选列分组；宿主标记为 `required` 或未列入 `optionalColumns` 的列保持勾选并禁用，工作台示例把全部列列为可选项；列顺序每行带序号、固定/已隐藏徽标与带边框的上下移动按钮；列宽把范围与当前宽度分层并复用 `.btn` 操作；底栏左侧为当前页签恢复与“恢复全部默认”，右侧为主按钮“完成”，空间不足以单行展示时整体换行。操作说明不再内联撑高面板，而是从信息按钮展开的共享锚定气泡（标题、当前页签徽标、关闭按钮与可滚动正文），`Esc`/外部点击按气泡、面板逐层关闭并返回焦点。
- `useRowActionBubble` 统一托管名称悬停/聚焦气泡的交互：精确指针悬停 150ms 打开、移出/移入气泡保留 180ms 缓冲、失焦保留 160ms，键盘聚焦（`:focus-visible`）立即打开，`ArrowUp`/`ArrowDown` 进入首末动作，触屏点按切换并聚焦首动作，右键菜单打开时互斥收起，选择动作或 `Esc`/`Tab` 后回焦触发按钮且不因回焦重开；自动过滤动作中的分隔项，只保留提示行下唯一分组线。`RowActionBubble` 继续作为共享气泡呈现，`.row-action-bubble-trigger` 提供触发器重置、焦点环与按内容宽度收缩（`width: fit-content; max-width: 100%`），使侧向气泡锚定在名称内容右缘而非单元格右缘，箭头紧贴名称后展开。
- 选择列显隐策略由 `shouldShowSelectionColumn({ mode, batchActive })` 与 `shouldShowInlineSelection({ mode, batchActive })` 统一裁决：宿主在 `.table-card` 标注 `data-selection-column={mode}`。`reserved` 始终渲染 44px `.col-check` 并保留占位，非批量态也常驻显示表头/行复选框（禁用项保持降透明度），避免空列占位；`on-demand` 仅在批量态激活时渲染选择列，默认态不保留空白列并渲染首列内联 `SelectionReveal`，挂载时同步省略 `ResizableColgroup` 的 `leadingWidth` 与 `tableMinWidth` 的 44px 预算。`.selection-reveal*` 共享样式不占列宽：精确指针悬停行/表头、键盘聚焦或选中时显示内联复选框，并仅将当前行（或表头）第一列内容局部右移（默认 26px，可由 `--selection-reveal-shift` 覆盖），列宽与其他行保持不动；`prefers-reduced-motion` 下随全局规则降级。
- 滚动条：基础档起通过 `proxyScrollbar` 在表尾挂载 `TableScrollbar` 轻量横向代理，`workbench` 追加 `overlayScrollbars` 独立双轴视口；两者均支持 `showTrack`（默认 `true`），关闭时隐藏轨道底色、边框与步进箭头、仅保留滑块，独立视口保留 16px 槽位占位以避免布局跳动。独立滚动视口纵向按 `routeTableViewportScroll` 分配归属（桌面滚轮与手机触摸）：表格顶边未到 `--topbar-h` 吸顶线前先滚动页面、逐渐露出更多表格高度，吸顶后滚动表格内部，内部到顶/底后继续带动页面，向上滚动先回滚表格再到顶后回退页面；触摸纵向由组件接管并保留惯性，横向保持原生滚动与 `overscroll-behavior-x: contain`。
- 窄屏表尾：`TableFooter` 在 ≤640px 且挂载 `TablePagination` 时收为单行（摘要 + 上一页 / 页码入口 / 下一页），每页条数与页码跳转进入 `TablePagination` 复用的 `FilterBottomSheet` 底部弹层；宿主可传 `compactSummary`，省略时沿用 `summary` 并单行省略，完整摘要仍显示在弹层；弹层内的每页条数由触发按钮打开组件内锚定气泡选项面板（经 `FilterBottomSheet` 的 `layer` 插槽渲染在弹窗内、正文滚动区之上，宽度跟随触发按钮并夹在弹层边界内，空间不足时上翻且选项区可滚动），列出 `pageSize.options` 预设并带“自定义…”数字输入与应用按钮，`pageSize.allowCustom` 可关闭，`min`/`max` 限定范围；641px 起保持完整表尾，自定义分页插槽不触发单行收纳。
- 宿主页面自定义样式只允许做布局与业务令牌映射，不重写表格原语外观。

#### 宿主职责

- 数据获取、查询缓存、URL 与路由同步、服务端分页、权限、导出后端、字段格式化与状态徽标映射。
- 业务列定义、列宽默认值、筛选字段 spec、对象名词、存储键与导出文件名前缀。
- 选择快照解析、批量请求与部分失败恢复；组件只提供状态展示、动作触发与可访问交互。
- 页面级布局与外壳；`table-ui` 不渲染页面标题、侧栏、全局导航或 Toast 容器。

### 四档预设与能力清单

四档不是四个 npm 包，也不是四份组件复制品。`table-presets` 只维护一份能力清单、默认组合与验收映射；同一套 `table-core` 与 `table-ui` 通过能力开关、插槽和组合实现四档。

| 档位 | 继承 | 默认能力 | 典型任务 |
| --- | --- | --- | --- |
| `basic` | 无 | `sorting`、`columnResize`、`pagination`、`stickyFooter`、`tableStates`、`horizontalScroll`、`proxyScrollbar` | 只读预览、摘要列表、数据量受控的轻量页 |
| `lookup` | `basic` | 增加 `search`、`columnFilter` | 日常管理列表，以查找和浏览为主 |
| `action` | `lookup` | 增加 `selection`、`bulkMode`、`bulkSelectionScope`、`rowActions`、`export`、`toolbarTiers`、`viewMode`、`cardDisplayMode`、`cardDetailPanel`、`rowContextMenu` | 需要选择、批量变更、导出或审核的列表 |
| `workbench` | `action` | 增加 `displayPanel`、`columnOrder`、`conditionFilter`、`dualFilter`、`filterExportMenu`、`filterGroupTabs`、`overlayScrollbars` | 列多、操作密集、需要列偏好、双筛选与完整导出路径的宽表 |

能力清单结构：

```json
{
  "version": 1,
  "presets": {
    "basic": {
      "extends": null,
      "capabilities": [
        "sorting",
        "columnResize",
        "pagination",
        "stickyFooter",
        "tableStates",
        "horizontalScroll",
        "proxyScrollbar"
      ],
      "acceptance": [
        "sorting-controls",
        "column-resize",
        "sticky-footer",
        "states"
      ]
    },
    "lookup": {
      "extends": "basic",
      "capabilities": ["search", "columnFilter"],
      "acceptance": ["filter-single-source", "filter-chips-counts"]
    },
    "action": {
      "extends": "lookup",
      "capabilities": [
        "selection",
        "bulkMode",
        "bulkSelectionScope",
        "rowActions",
        "export",
        "toolbarTiers",
        "viewMode",
        "cardDisplayMode",
        "cardDetailPanel",
        "rowContextMenu"
      ],
      "acceptance": [
        "selection-scope",
        "bulk-mode-checkboxes",
        "bulk-dock-adaptive",
        "toolbar-overflow",
        "card-view-parity"
      ]
    },
    "workbench": {
      "extends": "action",
      "capabilities": [
        "displayPanel",
        "columnOrder",
        "conditionFilter",
        "dualFilter",
        "filterExportMenu",
        "filterGroupTabs",
        "overlayScrollbars"
      ],
      "acceptance": [
        "display-panel",
        "column-order-drag",
        "filter-dual-entry",
        "overlay-scrollbars"
      ]
    }
  }
}
```

清单规则：

- 能力名使用稳定的 kebab-case 或 camelCase 标识符，作为代码、文档与验收的唯一词汇。
- `extends` 只表达默认继承；项目可以显式关闭某项能力，并在项目设计说明中写明理由，例如固定顺序过程表关闭排序与列宽。
- 预设默认只装配启用能力对应的状态、DOM 与样式；基础表不初始化选择、批量条、显示选项等增强能力。
- 预设不提供“大而全”的总控组件；宿主按需组合原语，或使用 recipe 的默认接线后修改业务部分。

消费层级：

- **原语组合**：特殊页面直接使用 `table-ui` 组件与 `table-core` 函数，不受预设限制。
- **预设默认接线**：使用 `table-presets` 解析出的能力与默认组合 hook，快速搭建标准档位页面。
- **复制 recipe**：把对应档位的页面组装模板复制进项目，替换数据、列、筛选字段、URL、应用接口(Application Programming Interface, API)、权限与导出；复制后归项目所有，包升级不覆盖。
- **能力覆盖**：允许按能力单独开关、传入插槽替换工具栏/单元格/面板；新增能力必须对应真实任务，不因库支持就默认打开。

### 分发、版本与规则

Kumo 的混合分发模式提供了以下参考：

- 稳定组件发布为 npm 包，按组件子路径导出，使用语义令牌，并提供可选 standalone 样式。
- 页面级复合块（Blocks）通过 CLI 复制进项目，代码归项目所有，适合高定制场景。
- 精简设计规则以单文件 skill 表达，使用规则与 Good/Avoid 示例，可用 `npx skills add` 安装。

本项目采用混合模式：

- `table-core` 与 `table-ui` 作为版本化包，承担稳定逻辑、修复与可访问性改进；跨项目升级通过版本号控制。
- `table-presets` 作为版本化包提供能力清单与默认接线；页面级组装以 `recipes/` 可复制模板为主，避免把高变化页面锁死在包内。
- 不实现 CLI 与 registry 服务；当 recipe 数量增加或跨项目同步频繁时，再评估 registry 与安装命令。
- 版本使用语义化版本与变更记录；recipe 顶部记录生成时的包版本或提交，便于升级时比对。
- 三个包发布到公开 npm，并通过 GitHub Actions Trusted Publishing 发布与生成 provenance；离线或可移植构建可改用 `pnpm pack:packages` 生成的 tarball。
- 仓库包含 `packages/table-core`、`packages/table-ui`、`packages/table-presets`、`apps/workbench`、`recipes/` 与 `docs/`。

### 验证与验收

- `table-core`：选择、批量模式、分页、列宽、筛选、工具栏、气泡定位等纯函数单测全部通过。
- `table-ui`：组件渲染与交互测试通过；`apps/workbench` 的单测与构建通过。
- 包消费：独立 Vite + React 19 + TypeScript 示例能安装、导入、加载样式并完成构建，无重复 React 实例与类型错误。
- 文档：包 README、导出与接口参考、四档能力清单、recipe 使用说明与变更记录随实现同步。

### 已知边界与后续考虑

- **样式类名**：当前保持既有类名契约；若后续出现跨项目样式冲突，再评估迁移到 `tk-` 命名空间。
- **Kumo 与 Tailwind**：当前只做令牌映射；若宿主统一使用 Kumo + Tailwind v4，再评估提供 Tailwind 预设或改用 Base UI 内部实现。
- **recipe 漂移**：复制后的 recipe 不自动接收修复；通过版本标记、变更记录和升级差异说明控制，不静默覆盖项目代码。

### 参考

- [Kumo Design skill](https://kumo-ui.com/skill/)
- [Kumo Installation](https://kumo-ui.com/installation)
- [cloudflare/kumo](https://github.com/cloudflare/kumo)
- [shadcn/ui registry 文档](https://ui.shadcn.com/docs.md)
