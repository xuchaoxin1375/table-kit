## 表格组件库与四档预设设计

- 状态：Accepted
- 日期：2027-01-01
- 技术基线：React 19 + TypeScript，层叠样式表(CSS)自定义属性主题；pnpm workspace
- 首个消费项目：`domain-dashboard`
- 规范真源：`skills-for-developer` 中的 `admin-console-design`、`adaptive-responsive-guide` 等 skill
- 参考：[Kumo Design skill](https://kumo-ui.com/skill/)、[Kumo Installation](https://kumo-ui.com/installation)、[cloudflare/kumo](https://github.com/cloudflare/kumo)

### 背景与目标

`domain-dashboard` 已沉淀一套通过实际页面验证的表格交互与视觉规范，`skills-for-developer` 中也保存了对应的规范文档和 `table-workbench` 参考实现。多个 React + TypeScript 项目需要复用同一套表格设计，但当前存在三份需要手工同步的来源：

- `domain-dashboard` 的 `apps/web/src/components/table/`、`apps/web/src/lib/` 与 `styles.css`。
- `skills-for-developer/skills/admin-console-design/assets/examples/table-workbench/` 的参考实现。
- `skills-for-developer` 中的表格规范文档与四档能力说明。

本次目标：

- 建立单一源码真源的共享表格套件，供多个 React 19 + TypeScript 项目按版本消费。
- 把纯逻辑、界面组件、四档预设与宿主业务边界分开，避免业务状态进入共享包。
- 以能力清单和可复制 recipe 表达“基础表 / 查找表 / 操作表 / 工作台表”，不维护四套重复实现。
- 参考 Kumo 的混合分发模式：稳定组件走包，页面级组合走可复制 recipe，并配套一份精简、可执行的设计 skill。
- 保留现有已验证行为、文档对象模型(DOM)语义、无障碍富互联网应用(ARIA)属性、视觉与验收口径，迁移期间不回归。

### 非目标

- 不在第一阶段建设覆盖按钮、表单、导航等所有控件的完整设计系统。
- 不把现有表格交互重写到 Kumo、Base UI 或 Tailwind；样式先以 CSS 自定义属性与现有类名契约迁移。
- 不把数据请求、统一资源定位符(URL)查询状态、权限、业务字段、导出后端、对象名词写进共享组件。
- 不在第一阶段自建完整命令行界面(Command Line Interface, CLI)、文档站或私有 registry；先交付包与 recipe 目录，确有需要再补。

### 当前问题

- **重复维护**：同一批原语在 `domain-dashboard` 和 `table-workbench` 各有一份，修复与验收需要双份执行。
- **边界模糊**：`table-workbench` 同时承担演示宿主、档位切换、示例数据与可复用原语，直接复制会把示例业务带入项目。
- **预设靠文档复制**：四档能力只存在于规范文档和演示宿主配置中，新项目需要人工挑选组件并重新接线。
- **缺少稳定版本面**：跨项目复用没有包入口、子路径导出与版本变更说明，难以判断升级影响。

### 目标结构

```mermaid
flowchart LR
  core["table-core<br/>纯 TypeScript 逻辑与类型"]
  ui["table-ui<br/>React 组件与样式"]
  presets["table-presets<br/>能力清单与 recipes"]
  apps["项目应用<br/>domain-dashboard 等"]
  skill["table-design skill<br/>精简规则与验收"]
  ui --> core
  presets --> ui
  apps --> presets
  apps --> ui
  skill -.约束与检查.-> apps
```

依赖只能从上层指向下层：`table-ui` 依赖 `table-core`，`table-presets` 依赖 `table-ui` 与 `table-core`，项目应用消费包与 recipe；skill 约束项目实现与验收，不承载运行时依赖。

| 包或目录 | 职责 | 包含 | 不包含 |
| --- | --- | --- | --- |
| `packages/table-core` | 纯 TypeScript 逻辑与共享类型，零 React、零 CSS | 选择集合运算与作用域汇总、批量模式状态、分页、列宽几何、偏好迁移、筛选条件模型与选项工具、工具栏分档、气泡定位、能力清单类型 | DOM 操作、React hook、样式、业务字段 |
| `packages/table-ui` | 受控 React 组件、必要 DOM hook 与样式 | 表格原语、列宽把手、表尾与分页、批量浮条与选择范围菜单、筛选面板与底部抽屉、锚定气泡、右键菜单、显示选项、卡片视图与详情面板、主题令牌与组件 CSS | 数据请求、路由与 URL 状态、权限、导出后端、示例数据 |
| `packages/table-presets` | 四档能力清单、默认接线辅助与 recipe 元数据 | `TABLE_PRESETS`、能力解析函数、每档所需组件与验收项、可选默认组合 hook | 另一套组件实现、业务页面 |
| `apps/workbench` | 可运行示例与文档宿主 | 由 `table-workbench` 迁入的演示、四档切换、组件用法与视觉回归样张 | 被业务项目直接复制的示例数据与档位开关 |
| `recipes/` | 页面级可复制组装模板 | `basic`、`lookup`、`action`、`workbench` 四份宿主接线模板，版本标记与替换点说明 | 自动覆盖项目已有文件、业务逻辑 |

### 包边界与公开接口

#### table-core

- 只导出纯函数、常量与类型，保持现有已验证算法语义。
- 首批迁移候选：`selection.ts`、`bulk-mode.ts`、`pagination.ts`、`table-geometry.ts`、`table-preferences.ts`、`filter-condition-model.ts`、`filter-conditions.ts`、`filter-option-utils.ts`、`filter-selection.ts`、`filter-export.ts`、`filter-values.ts`、`toolbar-tier.ts`、`toolbar-overflow.ts`、`popover-position.ts`、`context-menu.ts`。
- 不把项目专属的账号/域名筛选配置、URL 参数解析、逗号分隔值(Comma-Separated Values, CSV)列定义或持久化键带入核心包；存储键、导出前缀与对象名词由宿主传入。

#### table-ui

- 组件以受控 props、回调和插槽为主；复合组件优先于单个“全功能表格”组件。
- 首批迁移候选：`TableParts`、`ColumnResizer`、`column-fit`/`useColumnAutoFit`、`TableFooter`、`TablePagination`、`TableScrollbar`、`TableOverlayScrollbars`、`AnchoredPopover` 与 `useAnchoredPopover`、`RowContextMenu`、`RowActionBubble`、`BulkActionBar`、`SelectionScopeMenu`、`DisplayPanel`、`ToolbarMoreSheet`、`ViewModeToggle`、`CardDisplayModeToggle`、`CardListOptions`、`CardDetailPanel`、`FilterConditionsPanel`、`FilterConditionChips`、`FilterBottomSheet`、`FilterGroupTabsPanel`、`ColumnFilterPopover` 及相关子组件。
- 图标通过适配器或注入组件提供，默认适配器只作示例，不强制宿主使用同一图标库。
- 需要宿主决定的文案、对象名词、禁用原因、宽度范围、存储键与回调全部显式传入，不读全局业务 store。
- 包以 ECMAScript 模块(ECMAScript Modules, ESM)与子路径导出为主，按能力分组导出，例如 `@scope/table-ui/table`、`@scope/table-ui/bulk`、`@scope/table-ui/filters`、`@scope/table-ui/overlays`、`@scope/table-ui/styles.css`；具体导出名在实现阶段冻结。
- `react` 与 `react-dom` 作为 peerDependencies；构建产物带类型声明，支持 tree-shaking。

#### 样式与令牌

- 以语义 CSS 自定义属性作为主题契约，包内提供默认浅色与深色值，宿主可映射到现有 `--c-*`、Kumo 或其他设计令牌。
- 第一阶段的类名与 DOM 契约保持现有已验证值，避免迁移同时引入全量重命名风险；新增组件使用明确的包内前缀，现有类名冲突通过只引入一套表格样式与 CSS 级联层控制。
- 样式随包提供单一入口，包含组件样式、玻璃预设与无 `backdrop-filter`、减少透明、高对比回退；宿主不得再复制一份组件 CSS。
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
| `basic` | 无 | `sorting`、`columnResize`、`pagination`、`stickyFooter`、`tableStates`、`horizontalScroll` | 只读预览、摘要列表、数据量受控的轻量页 |
| `lookup` | `basic` | 增加 `search`、`columnFilter` | 日常管理列表，以查找和浏览为主 |
| `action` | `lookup` | 增加 `selection`、`bulkMode`、`bulkSelectionScope`、`rowActions`、`export`、`toolbarTiers`、`viewMode`、`cardDisplayMode`、`cardDetailPanel`、`rowContextMenu`、`proxyScrollbar` | 需要选择、批量变更、导出或审核的列表 |
| `workbench` | `action` | 增加 `displayPanel`、`columnOrder`、`conditionFilter`、`dualFilter`、`filterExportMenu`、`filterGroupTabs`、`overlayScrollbars` | 列多、操作密集、需要列偏好、双筛选与完整导出路径的宽表 |

能力清单草案：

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
        "horizontalScroll"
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
        "rowContextMenu",
        "proxyScrollbar"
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

- 能力名使用稳定的 kebab-case 或 camelCase 标识符，作为代码、文档与验收的唯一词汇；最终命名在实现阶段冻结。
- `extends` 只表达默认继承；项目可以显式关闭某项能力，并在项目设计说明中写明理由，例如固定顺序过程表关闭排序与列宽。
- 预设默认只装配启用能力对应的状态、DOM 与样式；基础表不初始化选择、批量条、显示选项等增强能力。
- 预设不提供“大而全”的总控组件；宿主按需组合原语，或使用 recipe 的默认接线后修改业务部分。

消费层级：

- **原语组合**：特殊页面直接使用 `table-ui` 组件与 `table-core` 函数，不受预设限制。
- **预设默认接线**：使用 `table-presets` 解析出的能力与默认组合 hook，快速搭建标准档位页面。
- **复制 recipe**：把对应档位的页面组装模板复制进项目，替换数据、列、筛选字段、URL、应用接口(Application Programming Interface, API)、权限与导出；复制后归项目所有，包升级不覆盖。
- **能力覆盖**：允许按能力单独开关、传入插槽替换工具栏/单元格/面板；新增能力必须对应真实任务，不因库支持就默认打开。

### 分发、版本与 skill

Kumo 的做法提供三点参考：

- 稳定组件发布为 npm 包，按组件子路径导出，使用语义令牌，并提供可选 standalone 样式。
- 页面级复合块（Blocks）通过 CLI 复制进项目，代码归项目所有，适合高定制场景。
- 随库提供精简设计 skill：单文件 `SKILL.md` 以规则和 Good/Avoid 示例表达，可用 `npx skills add` 安装；当前文档标注版本为 v2.22.0（2027-01-01 检索）。

本项目采用混合模式：

- `table-core` 与 `table-ui` 作为版本化包，承担稳定逻辑、修复与可访问性改进；跨项目升级通过版本号控制。
- `table-presets` 作为版本化包提供能力清单与默认接线；页面级组装以 `recipes/` 可复制模板为主，避免把高变化页面锁死在包内。
- 第一阶段不实现 CLI 与 registry 服务；当 recipe 数量增加或跨项目同步频繁时，再补 Kumo/shadcn 风格的 JavaScript 对象表示法(JavaScript Object Notation, JSON)registry 与安装命令。
- 版本使用语义化版本与 Changesets 风格的变更记录；recipe 顶部记录生成时的包版本或提交，便于升级时比对。发布到公开 npm、私有 registry 还是 GitHub Release tarball 待确认，先以本地 link 或 tarball 完成首个消费者验证。
- 仓库结构与实现阶段一起落地：`packages/table-core`、`packages/table-ui`、`packages/table-presets`、`apps/workbench`、`recipes/`、`docs/`。

skill 设计单独见 [表格设计 skill 设计](table-design-skill.md)。

### 迁移路线

#### 确认设计与契约

- 确认包名、作用域、分发方式、样式类名策略与 skill 名称。
- 冻结首批包边界、导出分组、令牌契约与四档能力清单。
- 选择首个迁移页面或组件，并记录不纳入首批迁移的项目专属逻辑。

#### 抽取核心与界面包

- 新建 `table-kit` 仓库与 pnpm workspace，建立 `table-core`、`table-ui` 与 `apps/workbench`。
- 先迁移纯函数及单测到 `table-core`，保持函数签名与行为不变。
- 再迁移 `table-ui` 组件与样式，`apps/workbench` 改为消费包；原有测试与构建通过。
- 在 `domain-dashboard` 增加包依赖，可先通过本地路径或 tarball 消费；用重导出或逐组件替换方式迁移，保留本地旧实现作为回退点，直到同一页面与共享原语验证通过后再删除重复代码。
- 完成独立消费 fixture 的类型检查、构建与样式加载验证。

#### 预设、recipes 与 skill

- 实现 `table-presets` 能力清单、解析函数与默认组合 hook。
- 编写四档 recipes，说明每档启用能力、必须接入的宿主状态、不可默认实例化的能力与验收项。
- 在 `skills-for-developer` 新增精简 `table-design` skill，并将 `admin-console-design` 的表格入口指向包与 skill；保留规范正文作为验收与边界正本。
- 增加校验脚本，检查能力清单、README 索引与 skill 文档的术语一致性。

#### 多项目接入与按需增强

- 第二个项目按 `basic` 或 `lookup` 接入，验证包在多项目中的令牌映射与样式隔离。
- 根据实际需求决定发布渠道与是否需要 registry/CLI。
- 只有当其他控件域也出现稳定跨项目重复时，再评估扩展为更广义界面套件。

回退方式：迁移期间保留项目本地原实现与导入路径，可按页面或组件回退；包以固定版本进入 lockfile，不在未验证前替换所有页面。

### 验证与验收

- `table-core`：迁移现有选择、批量模式、分页、列宽、筛选、工具栏、气泡定位等纯函数单测，全部通过。
- `table-ui`：组件渲染与交互测试通过；`apps/workbench` 的现有单测与构建通过。
- 包消费：独立 Vite + React 19 + TypeScript fixture 能安装、导入、加载样式并完成构建，无重复 React 实例与类型错误。
- `domain-dashboard`：`pnpm check`、`pnpm build` 通过；实际入口 `http://127.0.0.1:8765/` 走查受影响表格，核对桌面 1280 与窄屏关键状态、控制台错误与服务端日志。
- 规范与 skill：`check-skills.py --no-harness --strict`、`check-links.py`、`link-skills.ps1 -Harness all -VerifyOnly` 通过；新 skill 完成触发与命中可用性复核。
- 文档：包 README、导出与接口参考、四档能力清单、recipe 使用说明与变更记录随实现同步。

### 风险与待确认

- **包名与分发**：`@table-kit/*`、个人 npm scope 或其他命名待确认；公开 npm、私有 registry 或 GitHub Release tarball 待确认。
- **样式类名**：第一阶段保持现有类名降低迁移风险，还是同步迁移到 `tk-` 命名空间；需要结合其他项目的样式冲突风险决定。
- **skill 名称与归属**：工作名为 `table-design`；需确认是独立新 skill 还是作为 `admin-console-design` 的紧凑模式存在，并避免与 `admin-console-design` 产生两套冲突规则。
- **首个迁移目标**：建议从 `TableParts`、`ColumnResizer`、`TableFooter`、`TablePagination`、`AnchoredPopover` 等跨页原语开始，再迁移页面；具体页面待确认。
- **Kumo 与 Tailwind**：当前不迁移实现栈，只映射令牌；若后续所有项目统一使用 Kumo + Tailwind v4，再评估是否提供 Tailwind 预设或改用 Base UI 内部实现。
- **recipe 漂移**：复制后的 recipe 不自动接收修复；通过版本标记、变更记录和升级差异说明控制，不静默覆盖项目代码。

### 参考

- [Kumo Design skill](https://kumo-ui.com/skill/)
- [Kumo Installation](https://kumo-ui.com/installation)
- [cloudflare/kumo](https://github.com/cloudflare/kumo)
- [shadcn/ui registry 文档](https://ui.shadcn.com/docs.md)
