## table-kit

[English](./README.md) | 简体中文

面向 React 19 + TypeScript 项目的共享表格套件：提供纯 TypeScript 逻辑与类型、受控 React 组件与语义样式，以及基础表、查找表、操作表、工作台表四档能力预设，方便在多个项目中复用同一套表格体验。

[在线示例](https://xuchaoxin1375.github.io/table-kit/) · [四档模板](recipes/README.md) · [设计说明](docs/design/architecture.md) · [变更记录](CHANGELOG.md)

[![工作台表档位样张：显示选项、条件筛选、独立滚动视口与吸底表尾](https://xuchaoxin1375.github.io/table-kit/showcase/demo-workbench.png)](https://xuchaoxin1375.github.io/table-kit/)

### 包

`table-kit` 是私有 pnpm workspace，对外发布三个独立 npm 包。它们在同一个发布流程中保持同一版本，但各自拥有独立的 manifest、导出入口、README 与 LICENSE。`table-kit-ui` 与 `table-kit-presets` 精确依赖同版本的 `table-kit-core`，同时直接安装 `table-kit-core` 时请保持版本一致。

| npm 包 | 职责 | 依赖 |
| --- | --- | --- |
| [`table-kit-core`](packages/table-core/README.md) | 纯 TypeScript 逻辑与类型：选择、批量模式、分页、列宽几何、偏好迁移、筛选模型、工具栏分档、气泡定位、滚动条几何、能力清单类型 | 无运行时依赖 |
| [`table-kit-ui`](packages/table-ui/README.md) | 受控 React 组件与 CSS 自定义属性样式：表格原语、列宽把手、表尾分页、批量浮条、选择范围、筛选、气泡、右键菜单、显示选项、卡片视图 | `table-kit-core`；peerDependencies 为 `react@^19`、`react-dom@^19` |
| [`table-kit-presets`](packages/table-presets/README.md) | 基础表、查找表、操作表、工作台表四档能力清单与继承解析 | `table-kit-core` |

`apps/workbench` 是可运行示例宿主，`recipes` 是四档页面级可复制模板，两者都不发布到 npm。

### 环境要求

- `table-kit-ui` 需要 React 19 与 React DOM 19。
- 使用支持 `exports` 的打包器，以及 TypeScript `moduleResolution: "bundler"` 或 `"nodeNext"`。
- 仅提供 ESM 构建。
- 仓库开发需要 Node.js 24.x 与 pnpm 12.x。

### 安装

同时使用 UI 原语、四档预设并直接导入核心包时，把三个包一起安装：

```bash
pnpm add table-kit-core table-kit-ui table-kit-presets react@19 react-dom@19
```

或使用 npm：

```bash
npm install table-kit-core table-kit-ui table-kit-presets react@19 react-dom@19
```

只使用部分能力时可按需安装：

- 仅纯逻辑：`pnpm add table-kit-core`
- 仅 UI 原语：`pnpm add table-kit-ui react@19 react-dom@19`
- 仅四档预设：`pnpm add table-kit-presets`

`table-kit-ui` 与 `table-kit-presets` 会自动安装 `table-kit-core`，但在 pnpm 的严格依赖布局下，如果项目代码直接导入 `table-kit-core`，仍需将它列为直接依赖。

### 快速开始

```tsx
import { useState } from "react";
import { resolveTablePreset } from "table-kit-presets";
import { TableFooter, TablePagination } from "table-kit-ui";
import "table-kit-ui/styles.css";

export function PagedFooter() {
  const [page, setPage] = useState(1);
  const preset = resolveTablePreset("action");

  return (
    <TableFooter
      summary={`档位：${preset.id} · 第 ${page} / 5 页`}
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

更多每页条数示例、样式选项与组件用法见 [`table-kit-ui` README](packages/table-ui/README.md)。

### 主要能力

- **纯逻辑核心**：选择作用域、批量模式、列宽几何、分页、筛选模型与导出辅助、工具栏分档、气泡定位、滚动条几何与视口滚动归属。
- **可访问 UI 原语**：受控组件、插槽、回调、键盘与指针交互、语义 CSS 令牌，以及覆盖关键流程的行为测试。
- **四档能力预设**：`basic`、`lookup`、`action`、`workbench` 描述启用哪些能力；页面按需组合 `table-kit-ui` 原语或复制 recipe，不依赖单一的全能表格组件。
- **子路径导出**：可从 `table-kit-ui` 根入口，或从 `table-kit-ui/table`、`table-kit-ui/overlays`、`table-kit-ui/filters`、`table-kit-ui/ui`、`table-kit-ui/hooks` 导入；样式入口为 `table-kit-ui/styles.css`。
- **主题与毛玻璃**：
  - 默认令牌位于零优先级 `:where(:root)`，深色令牌通过 `:where(:root[data-theme="dark"])` 提供；宿主可覆盖 `--c-*` 与 `--glass-*` 语义变量。
  - 在 `html` 或根容器设置 `data-table-kit-glass="off"` 可统一回退为实色表面；无 `backdrop-filter`、减少透明与高对比模式下会自动回退。
- **图标**：内置静态图标集，并支持通过 `IconProvider` 替换为宿主图标系统。
- **滚动条与独立滚动视口**：
  - 基础、查找与操作档在表尾使用轻量横向代理滚动条；工作台档使用横向与纵向常驻滚动条的独立滚动视口。
  - 独立滚动视口的桌面滚轮与手机触摸纵向滚动遵循“表头未吸顶先滚页面”：滚动区顶边到达 `--topbar-h` 吸顶线前先带动页面上移，吸顶后滚动表格内部，内部到顶或底后继续带动页面。
- **窄屏表尾与分页**：
  - `TableFooter` 与 `TablePagination` 组合时在 640px 及以下收为单行。
  - 每页条数与页码跳转进入底部弹层，包含锚定气泡选项面板与带校验的自定义条数输入。
- **选择、行操作与浮层**：
  - 支持按需选择列与常驻选择列；`useRowActionBubble` 统一协调悬停、聚焦、触屏与右键菜单入口。
  - 内容自适应的锚定气泡、显示选项面板与受控浮层共享毛玻璃与焦点管理行为。

### 文档与示例

- [在线示例：四档表格演示](https://xuchaoxin1375.github.io/table-kit/)——基础表、查找表、操作表与工作台表，包含独立滚动视口、毛玻璃、滚动条轨道与选择列的“效果配置”入口。
- [四档表格 recipes](recipes/README.md)——可复制页面模板与宿主接线边界。
- [设计说明](docs/design/architecture.md) 与 [ADR-0001](docs/adr/0001-package-layers-and-distribution.md)——分层、分发方式与设计取舍。
- 包级 README：[`table-kit-core`](packages/table-core/README.md)、[`table-kit-ui`](packages/table-ui/README.md)、[`table-kit-presets`](packages/table-presets/README.md)。
- [变更记录](CHANGELOG.md)。

### 仓库开发

以下步骤用于在本仓库内运行检查与示例；使用已发布 npm 包请直接查看上文“安装”。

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

### 打包与发布

- `pnpm pack:packages` 生成 `dist-packages/*.tgz`；消费方可将 tarball 放入仓库内 vendor 目录，并通过 pnpm workspace 的 `overrides` 解析包间依赖，从而在没有 registry 的情况下保持可移植构建。
- 推送 `v*` 标签会触发 `.github/workflows/publish.yml`，按依赖顺序使用 npm Trusted Publishing（GitHub Actions OIDC）发布三个包并生成 provenance；首次使用某个包时需在 npm 包设置中配置对应的 Trusted Publisher。
- 版本变化见 [CHANGELOG.md](CHANGELOG.md)。
- 许可：[MIT](LICENSE)。
