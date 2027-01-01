## table-kit

面向 React 19 + TypeScript 项目的共享表格套件：把已在 `domain-dashboard` 与 `skills-for-developer` 中验证的表格交互、样式与四档能力清单收口为可版本化复用的包。

- 设计说明：[表格组件库与四档预设设计](docs/design/architecture.md)
- 决策记录：[ADR-0001：表格套件分层与混合分发](docs/adr/0001-package-layers-and-distribution.md)
- 精简 skill 设计：[表格设计 skill 设计](docs/design/table-design-skill.md)

### 包与目录

| 路径 | 职责 |
| --- | --- |
| `packages/table-core` | 纯 TypeScript 逻辑与类型：选择作用域、批量模式、分页、列宽几何、偏好迁移、筛选模型、工具栏分档、气泡定位、能力清单类型 |
| `packages/table-ui` | 受控 React 组件与 CSS 自定义属性样式：表格原语、列宽把手、表尾分页、批量浮条、选择范围菜单、筛选面板、锚定气泡、右键菜单、显示选项、卡片视图 |
| `packages/table-presets` | 基础表 / 查找表 / 操作表 / 工作台表四档能力清单与继承解析 |
| `apps/workbench` | 可运行示例宿主，演示四档裁剪与组件接线 |

### 开始使用

环境要求：Node.js 24.x、pnpm 12.x。

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

启动示例宿主：

```bash
pnpm --filter table-kit-workbench dev
```

### 消费方式

公开 npm 包为 `table-kit-core`、`table-kit-ui` 与 `table-kit-presets`：

```bash
pnpm add table-kit-ui table-kit-presets react@19 react-dom@19
```

```tsx
import { resolveTablePreset } from "table-kit-presets";
import { summarizeSelection, tableMinWidth } from "table-kit-core";
import { BulkActionBar, ResizableColgroup, TableFooter } from "table-kit-ui";
import "table-kit-ui/styles.css";

const preset = resolveTablePreset("action");
```

- `table-kit-ui` 提供根入口以及 `table`、`overlays`、`filters`、`ui`、`hooks` 子路径导出，样式入口为 `table-kit-ui/styles.css`；当前只提供 ESM 构建，宿主使用支持 `exports` 的打包器与 React 19。
- `react` 与 `react-dom` 作为 peerDependencies，由宿主提供；跨仓库本地 link 消费时在构建工具中配置 React dedupe，避免加载两份 React。
- 样式默认令牌位于零优先级 `:where(:root)`，深色令牌通过 `:where(:root[data-theme="dark"])` 提供；宿主可在自身样式中覆盖 `--c-*` 与 `--glass-*` 语义变量。
- 图标默认使用包内静态图标；宿主可通过 `IconProvider` 注入自身图标系统，使所有套件组件改用宿主图标渲染。默认图标集集中在单个 `Icon` 模块以兼容按名称取图标的组件用法，宿主若需严格按图标裁剪可注入自己的 `Icon` 渲染器。`domain-dashboard` 通过 `lib/icons.tsx` 重导出包内 `Icon`，与套件组件共享同一份图标定义，不重复打包图标集。
- 组件只接收受控 props、插槽与回调；数据请求、URL 状态、权限、导出后端与业务字段留在宿主。
- 样式使用语义 CSS 自定义属性与共享玻璃预设；宿主通过覆盖令牌映射到自身设计系统。
- 条件筛选原语 `FilterConditionsPanel`、`FilterConditionChips` 及其核心模型支持自定义操作符联合类型（默认 10 种操作符，宿主可仅使用 `contains`/`equals`/`startsWith`/`endsWith` 等子集），并提供 `describeValueHint` 与 `summarizeCondition` 回调承载宿主字段语义。

### 当前范围与边界

- 已包含从 `skills-for-developer` 的 `table-workbench` 迁移的核心逻辑、UI 组件、样式、四档能力清单与示例宿主。
- `domain-dashboard` 通过提交到仓库的 `vendor/table-kit/*.tgz` 消费 `table-kit-core` 与 `table-kit-ui`，单独克隆无需同级源码目录；纯逻辑模块、交互 hooks、`TableParts`、`ColumnResizer`、`TableFooter`、`TablePagination`、`ViewModeToggle`、`BulkActionBar`、`SelectionScopeMenu`、`ActionLimitButton`、`RowActionBubble`、`CardDisplayModeToggle`、`CardListOptions`、`CardDetailPanel`、`AnchoredPopover`/`useAnchoredPopover`/`PopoverResizeHandle`、`ToolbarMoreSheet`、`RowContextMenu`、`DisplayPanel`、`Dialog`、筛选基础/浮层/条件原语、`useColumnAutoFit`/`column-fit`、`useColumnOrderDrag` 与 `TableOverlayScrollbars` 已改为从包重导出，图标统一复用包内 `Icon`；仅域名专属的 `DomainCardListOptions` 与文档保留在宿主。
- 跨仓库打包产物：`pnpm pack:packages` 生成 `dist-packages/*.tgz`；消费方把 tarball 放入仓库内 vendor 目录并通过 `pnpm-workspace.yaml` 的 `overrides` 解析包间依赖，即可在没有 registry 的情况下保持可移植构建。
- 示例宿主保留中性演示数据与档位切换，业务项目应只复用包原语或对应 recipe，不复制演示数据与页面外壳。
- 四档可复制模板位于 `recipes/shared/` 与 `recipes/{basic,lookup,action,workbench}/`，说明见 [四档表格 recipes](recipes/README.md)；版本变化见 [CHANGELOG](CHANGELOG.md)。
- 发布：推送 `v*` 标签会触发 `.github/workflows/publish.yml`，使用 npm Trusted Publishing（GitHub Actions OIDC）按顺序发布三个包并生成 provenance；首次发布后再在 npm 包设置中配置 Trusted Publisher。
- 许可： [MIT](LICENSE)。
