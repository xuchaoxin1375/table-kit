## table-kit-presets

`table-kit` 的四档能力清单与继承解析：`basic`、`lookup`、`action`、`workbench` 共享同一套实现，只通过能力开关组合。基础档起包含表尾横向代理滚动条（`proxyScrollbar`），工作台档追加带双轴常驻滚动条的独立滚动视口（`overlayScrollbars`）。

### 安装

```bash
pnpm add table-kit-presets
```

当前只提供 ESM 构建；命令以 pnpm 为例，也可使用 `npm install table-kit-presets`。与 `table-kit-core`、`table-kit-ui` 同版本发布，直接安装 `table-kit-core` 时请保持版本一致。

### 使用

```ts
import { resolveTablePreset, hasTableCapability } from "table-kit-presets";

const preset = resolveTablePreset("action");
if (hasTableCapability("action", "bulkMode")) {
  // 启用批量模式
}
```

四档只描述默认能力，不提供大而全的总控组件；页面仍按需组合 `table-kit-ui` 原语或复制 `recipes/` 模板。能力清单、验收项与模板说明见 [table-kit 仓库](https://github.com/xuchaoxin1375/table-kit)，四档交互见 [在线示例](https://xuchaoxin1375.github.io/table-kit/)。

### 许可

[MIT](./LICENSE)
