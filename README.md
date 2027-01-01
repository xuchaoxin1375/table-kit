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
pnpm --filter @table-kit/workbench dev
```

### 消费方式

```tsx
import { resolveTablePreset } from "@table-kit/presets";
import { summarizeSelection, tableMinWidth } from "@table-kit/core";
import { BulkActionBar, ResizableColgroup, TableFooter } from "@table-kit/ui";
import "@table-kit/ui/styles.css";

const preset = resolveTablePreset("action");
```

- `@table-kit/ui` 提供根入口以及 `table`、`overlays`、`filters`、`ui`、`hooks` 子路径导出，样式入口为 `@table-kit/ui/styles.css`。
- `react` 与 `react-dom` 作为 peerDependencies，由宿主提供；跨仓库本地 link 消费时在构建工具中配置 React dedupe，避免加载两份 React。
- 图标默认使用包内静态图标；宿主可通过 `IconProvider` 注入自身图标系统，使所有套件组件改用宿主图标渲染。
- 组件只接收受控 props、插槽与回调；数据请求、URL 状态、权限、导出后端与业务字段留在宿主。
- 样式使用语义 CSS 自定义属性与共享玻璃预设；宿主通过覆盖令牌映射到自身设计系统。

### 当前范围与边界

- 已包含从 `skills-for-developer` 的 `table-workbench` 迁移的核心逻辑、UI 组件、样式、四档能力清单与示例宿主。
- `domain-dashboard` 已通过本地 link 接入 `@table-kit/core` 与 `@table-kit/ui`：选择、批量模式、分页、列宽几何、筛选工具、工具栏分档、气泡定位等纯逻辑模块以及视图/卡片/批量/工具栏/吸底表尾/气泡宽度等 hooks 改为从包重导出，`TableParts`、`ColumnResizer` 与 `TableFooter` 改为从 UI 包重导出；其余带图标的 UI 原语待图标默认集可 tree-shake 后分批迁移。
- 示例宿主保留中性演示数据与档位切换，业务项目应只复用包原语或对应 recipe，不复制演示数据与页面外壳。
- 包名与发布渠道尚未定稿；跨仓库消费先通过工作区或本地包路径验证，后续再决定公开 npm、私有 registry 或发布 tarball。
- 四档页面级组装说明与宿主接线边界见 [四档表格 recipes](recipes/README.md)；其余 UI 原语的跨项目迁移按设计文档分阶段推进。
