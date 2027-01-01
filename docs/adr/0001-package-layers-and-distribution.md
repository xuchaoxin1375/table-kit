## ADR-0001：表格套件分层与混合分发

- 状态：Accepted
- 日期：2027-01-01
- 关联：[表格组件库与四档预设设计](../design/architecture.md)

### 背景

多个 React 19 + TypeScript 项目需要复用同一套表格设计规范与组件。当前 `domain-dashboard` 与 `skills-for-developer` 的 `table-workbench` 各自保存一份实现，四档能力只存在于规范文档与演示宿主配置中。直接复制会继续扩大漂移，直接做成单个全功能表格组件又会让业务状态、样式与 props 过度耦合。

### 决策

- 采用三层包：`table-core`（纯 TypeScript 逻辑）、`table-ui`（React 组件与层叠样式表(CSS)自定义属性样式）、`table-presets`（四档能力清单与默认接线）。
- 四档预设共享同一套实现，用能力清单和插槽组合表达；页面级组装以 `recipes/` 可复制模板交付，不维护四份组件。
- 参考 Kumo 的混合分发：稳定组件走版本化 npm 包，页面级组合走可复制 recipe；第一阶段不实现命令行界面(Command Line Interface, CLI)与 registry 服务。
- 技术栈以 React 19 + TypeScript 为主，样式先用 CSS 自定义属性与现有类名契约，不在同一阶段迁移到 Kumo、Base UI 或 Tailwind。
- 规范真源保留在 `skills-for-developer`，并新增精简的表格设计 skill；skill 约束实现与验收，不承载运行时依赖。

### 备选方案

- **单包全功能表格组件**：接入快，但业务数据、统一资源定位符(URL)状态、权限与导出会进入包或形成大量 props；四档差异靠开关堆叠，难以维护，放弃。
- **四个独立预设包**：隔离清晰，但共享修复需要跨包同步，版本组合复杂；改为单包内的能力清单与 recipe。
- **全部复制到项目**：定制自由，但无法集中修复可访问性与交互问题，多个项目持续漂移；只用于页面级 recipe。
- **全面迁移到 Kumo/Base UI + Tailwind**：可利用现成 primitives，但会重写已验证交互与宽度协议，迁移风险与成本高；保留为后续可选内部实现。

### 后果

- 需要新建独立仓库、维护发布版本与消费验证，但可获得单一真源和明确升级路径。
- `domain-dashboard` 在迁移期保留本地实现作为回退点，验证通过后再删除重复代码。
- `table-workbench` 从示例宿主迁为 `apps/workbench`，不再作为组件源码真源。
- 复制后的 recipe 不自动接收更新，需要版本标记与升级说明。
- 类名与令牌契约、包名、分发渠道和 skill 名称需在设计确认阶段定稿。

### 后续

- 完成 [表格组件库与四档预设设计](../design/architecture.md) 的待确认项并冻结首批导出与能力清单。
- 实现阶段按核心逻辑、界面组件、预设与 recipe、skill 的顺序推进，并逐阶段验证。
