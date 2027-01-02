## table-kit

面向 React 19 + TypeScript 项目的共享表格套件：提供表格原语、列宽与偏好、浮层与筛选、语义样式以及基础表 / 查找表 / 操作表 / 工作台表四档能力清单，可按版本复用在多个项目中。

在线示例：[四档表格演示](https://xuchaoxin1375.github.io/table-kit/)，可切换基础表、查找表、操作表与工作台表。

- 设计说明：[表格组件库与四档预设设计](docs/design/architecture.md)
- 决策记录：[ADR-0001：表格套件分层与混合分发](docs/adr/0001-package-layers-and-distribution.md)
- 四档模板：[recipes 使用说明](recipes/README.md)

### 包与目录

公开到 npm 的是三个独立包：`table-kit-core`、`table-kit-ui` 与 `table-kit-presets`。它们在同一个 pnpm workspace 中一起发布到同一版本，但各自拥有独立的 manifest、README、LICENSE 与导出入口；根包 `table-kit` 为私有 workspace，不发布，`apps/workbench` 与 `recipes` 也不发布。`table-kit-ui` 与 `table-kit-presets` 精确依赖同版本的 `table-kit-core`，同时直接安装 `table-kit-core` 时请保持版本一致。

| npm 包 | 仓库路径 | 职责 | 依赖 |
| --- | --- | --- | --- |
| `table-kit-core` | `packages/table-core` | 纯 TypeScript 逻辑与类型：选择作用域、批量模式、分页、列宽几何、偏好迁移、筛选模型、工具栏分档、气泡定位、能力清单类型 | 无运行时依赖 |
| `table-kit-ui` | `packages/table-ui` | 受控 React 组件与 CSS 自定义属性样式：表格原语、列宽把手、表尾分页、批量浮条、选择范围菜单、筛选面板、锚定气泡、右键菜单、显示选项、卡片视图 | `table-kit-core`；peerDependencies 为 `react@^19`、`react-dom@^19` |
| `table-kit-presets` | `packages/table-presets` | 基础表 / 查找表 / 操作表 / 工作台表四档能力清单与继承解析 | `table-kit-core` |
| 未发布 | `apps/workbench` | 可运行示例宿主，演示四档裁剪与组件接线，并部署为在线示例 | — |
| 未发布 | `recipes` | 四档页面级可复制组装模板与宿主接线说明 | — |

### 仓库开发

以下步骤用于在本仓库内运行检查与示例；使用已发布 npm 包请直接查看下文“安装与使用”。

环境要求：Node.js 24.x、pnpm 12.x。

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

完整验证可运行 `pnpm verify`，打包三个 npm 包可运行 `pnpm pack:packages`。

启动示例宿主：

```bash
pnpm --filter table-kit-workbench dev
```

### 安装与使用

三个包各自独立安装与发布；同时使用三者时，把 `table-kit-core` 也作为直接依赖安装（命令以 pnpm 为例，`npm install` 使用相同包名）：

```bash
pnpm add table-kit-core table-kit-ui table-kit-presets react@19 react-dom@19
```

只使用部分能力时可按需安装：

- 仅纯逻辑：`pnpm add table-kit-core`
- 仅 UI 原语：`pnpm add table-kit-ui react@19 react-dom@19`
- 仅四档预设：`pnpm add table-kit-presets`

直接导入 `table-kit-core` 时必须将它列为直接依赖，pnpm 的严格依赖布局不会把传递依赖暴露给项目代码。

```tsx
import { resolveTablePreset } from "table-kit-presets";
import { summarizeSelection, tableMinWidth } from "table-kit-core";
import { BulkActionBar, ResizableColgroup, TableFooter } from "table-kit-ui";
import "table-kit-ui/styles.css";

const preset = resolveTablePreset("action");
```

- `table-kit-ui` 提供根入口以及 `table`、`overlays`、`filters`、`ui`、`hooks` 子路径导出，样式入口为 `table-kit-ui/styles.css`；当前只提供 ESM 构建，宿主使用支持 `exports` 的打包器与 React 19。
- `react` 与 `react-dom` 作为 peerDependencies，由宿主提供；本地 link 或 monorepo 消费时在构建工具中配置 React dedupe，避免加载两份 React。
- 样式默认令牌位于零优先级 `:where(:root)`，深色令牌通过 `:where(:root[data-theme="dark"])` 提供；宿主可在自身样式中覆盖 `--c-*` 与 `--glass-*` 语义变量。共享毛玻璃预设应用于弹层、右键菜单、筛选导出/帮助菜单与批量条，默认开启；在 `html` 或根容器设置 `data-table-kit-glass="off"` 可统一回退实色，无 `backdrop-filter`、减少透明与高对比模式下自动回退。
- 图标默认使用包内静态图标；宿主可通过 `IconProvider` 注入自身图标系统，使所有套件组件改用宿主图标渲染。默认图标集集中在单个 `Icon` 模块以兼容按名称取图标的组件用法，宿主若需严格按图标裁剪可注入自己的 `Icon` 渲染器。
- 组件只接收受控 props、插槽与回调；数据请求、URL 状态、权限、导出后端与业务字段留在宿主。
- 样式使用语义 CSS 自定义属性与共享玻璃预设；宿主通过覆盖令牌映射到自身设计系统。
- 条件筛选原语 `FilterConditionsPanel`、`FilterConditionChips` 及其核心模型支持自定义操作符联合类型（默认 10 种操作符，宿主可仅使用 `contains`/`equals`/`startsWith`/`endsWith` 等子集），并提供 `describeValueHint` 与 `summarizeCondition` 回调承载宿主字段语义。
- 滚动条：基础、查找与操作档在表尾顶部使用 `TableScrollbar` 轻量横向代理条（宿主需隐藏原生横向滚动条），工作台档使用 `TableOverlayScrollbars` 配合 `.table-card.table-viewport-card`、`.table-scroll-frame` 与 `.table-scroll` 提供横向与右侧纵向常驻滚动条，包含步进箭头、无溢出满轨淡显、表尾/批量条避让与视口高度预算；独立滚动视口纵向遵循“表头未吸顶先滚页面”：桌面滚轮与手机触摸在表头到达 `--topbar-h` 吸顶线前先带动页面上移、逐步露出更多表格高度，吸顶后滚动表格内部，内部到顶/底后继续带动页面；横向触摸/滚轮仍只滚动表格。两者都支持 `showTrack={false}` 隐藏轨道底色、边框与箭头（独立视口保留 16px 槽位占位，仅保留滑块）。两种模式互斥，不要同时挂载，卡片视图不挂载表格滚动条。
- 窄屏表尾与分页：`TableFooter` 与 `TablePagination` 组合时在 ≤640px 收为单行——左侧摘要（可用 `compactSummary` 提供短文案，省略时沿用 `summary` 并单行省略）、右侧上一页 / 页码入口 / 下一页；每页条数与页码跳转进入 `TablePagination` 复用的 `FilterBottomSheet` 底部弹层（含跳页校验、每页条数锚定气泡选项面板与“自定义…”条数输入、Esc/遮罩关闭与焦点回退；宿主可用 `pageSize.allowCustom` 关闭自定义，用 `min`/`max` 限定范围），641px 起保持完整表尾。`TableFooter` 通过内部上下文向 `TablePagination` 提供摘要与每页条数，宿主无需重复传参；自定义分页插槽不触发单行收纳。
- 选择列与名称气泡：`shouldShowInlineSelection` + `SelectionReveal` 支持按需选择列——默认态不占 44px 空列，悬停行/表头或键盘聚焦时显示首列内联复选框并局部右移当前行首列内容，批量态切换为正式 `.col-check` 列；宿主在 `.table-card` 标注 `data-selection-column="reserved"` 时常驻保留 44px 列并始终显示表头/行复选框。`useRowActionBubble` + `RowActionBubble` 封装名称悬停/聚焦快捷操作气泡的延迟、键盘/触屏入口、右键菜单互斥与回焦，触发器按内容宽度收缩，气泡箭头紧贴名称右缘。
- 下拉菜单：`SplitButton` 的尾部箭头默认在悬停约 150ms 后自动展开菜单（移入菜单保持、离开约 180ms 收起），带箭头旋转与菜单入场/退出过渡，点击/键盘展开仍会固定菜单；`useHoverOpenMenu` 可复用于其他同类菜单式下拉。
- 二级菜单宽度：`AnchoredPopover` 与 `useAnchoredPopover` 支持 `widthMode="content"` 与 `minWidth`，按内容自然宽度收缩并夹在最大宽度与视口边界内；批量操作“更多”菜单、选择范围菜单、工具栏“更多”、名称操作气泡、`SplitButton` 下拉与操作说明气泡均按内容自适应，长摘要或长标签到达上限后再换行。`DisplayPanel` 的显示列以单一列表为每一列提供显示开关并显示已显示计数，不再拆分固定列/可选列分组（工作台示例全部列均可隐藏；宿主标记为固定或未列入可选列的列保持勾选并禁用）；列顺序以序号与固定/隐藏徽标配合带边框移动按钮，列宽分层展示范围与当前宽度，底栏为左侧恢复组与右侧完成按钮，操作说明通过信息按钮的气泡展开。

### 示例与模板

[![工作台表档位样张：显示选项、条件筛选、独立滚动视口与吸底表尾](https://xuchaoxin1375.github.io/table-kit/showcase/demo-workbench.png)](https://xuchaoxin1375.github.io/table-kit/)

- 在线示例：[四档表格演示](https://xuchaoxin1375.github.io/table-kit/)；源码位于 `apps/workbench`，推送 `main` 后由 GitHub Actions 构建并部署到 GitHub Pages。
- 工作台示例页在吸顶页眉右侧提供“效果配置”入口：桌面打开锚定气泡、窄屏打开底部弹层，以语义化开关配置独立滚动视口、毛玻璃、滚动条轨道与选择列，禁用项保留当前值并说明原因。
- 四档可复制模板位于 `recipes/shared/` 与 `recipes/{basic,lookup,action,workbench}/`，说明见 [四档表格 recipes](recipes/README.md)。
- 样张与更新方式见 [示例样张](docs/assets/README.md)；`apps/workbench` 演示四档裁剪与组件接线，业务项目只复用包原语或对应 recipe，不复制演示数据与页面外壳。

### 打包、发布与变更记录

- 跨仓库打包产物：`pnpm pack:packages` 生成 `dist-packages/*.tgz`；消费方可将 tarball 放入仓库内 vendor 目录并通过 `pnpm-workspace.yaml` 的 `overrides` 解析包间依赖，从而在没有 registry 的情况下保持可移植构建。
- 发布：推送 `v*` 标签会触发 `.github/workflows/publish.yml`，使用 npm Trusted Publishing（GitHub Actions OIDC）按依赖顺序发布三个包并生成 provenance；首次使用某个包时需在 npm 包设置中配置对应的 Trusted Publisher。
- 版本变化见 [CHANGELOG](CHANGELOG.md)。
- 许可：[MIT](LICENSE)。
