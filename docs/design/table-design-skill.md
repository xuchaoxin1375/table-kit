## 表格设计 skill 设计

- 状态：Accepted
- 日期：2027-01-01
- 关联：[表格组件库与四档预设设计](architecture.md)
- 参考：[Kumo Design skill](https://kumo-ui.com/skill/)、[kumo-design 源码](https://github.com/cloudflare/kumo/blob/main/skills/kumo-design/SKILL.md)

### 参考观察

Kumo 的设计 skill 是一个精简的单文件 `SKILL.md`：

- frontmatter 只有 `name` 与 `description`，说明何时加载。
- 正文以编号规则组织，每条规则有稳定标题、单句约束与 Good / Avoid 代码示例。
- 规则聚焦可判定的设计与实现红线，不重复完整组件文档；页面通过 `npx skills add cloudflare/kumo@kumo-design` 安装。
- 同样的内容可以发布为文档站页面，供人类与 agent 阅读。

本项目借鉴其形态，但不照搬其规则内容。现有 `admin-console-design` 已保存完整表格规范与验收边界，新 skill 只承担 agent 在编码与评审时最常违反、最容易判定的精简规则，避免复制另一套长篇规范。

### 定位与名称

- 工作名：`table-design`，最终名称待确认。
- 真源：按 `skills-for-developer` 约定放在 `skills-for-developer/skills/table-design/`，由现有链接脚本分发到各 harness。
- 关系：`admin-console-design` 是完整规范、四档边界与验收正本；`table-design` 是使用共享表格套件时的精简操作规则。冲突时以 `admin-console-design` 与项目 `AGENTS.md` 为准，skill 内显式写明优先级。
- 若后续 `table-kit` 对外发布，可从 `skills-for-developer` 同步生成 `table-kit/skills/table-design/SKILL.md` 或文档页面，不手写两份规则。

### 触发范围

`description` 草案：

> 使用共享表格套件设计、实现或评审 React 表格与类表格列表时加载。覆盖四档预设选择、精确列宽与填充列、选择作用域与批量模式、批量浮条自适应收纳、筛选回显与单一状态源、吸底表尾与停靠、浮层与焦点回退、卡片视图、令牌与回退。

明确不触发：纯后端接口、与表格无关的表单或导航页面；这类任务按 `admin-console-design`、`frontend-design` 等原有入口处理。

### 正文结构

- **适用范围与优先级**：说明与 `admin-console-design`、项目 `AGENTS.md`、包接口参考的关系。
- **开工顺序**：先读项目现有实现与 `DESIGN.md`，确认档位与能力清单，再选包原语或 recipe；禁止复制 `apps/workbench` 的示例数据与档位开关。
- **规则**：每条一个稳定标识符、一句可判定约束、Good 与 Avoid 示例；总长度控制在单文件可扫读范围，详细边界链接到 `admin-console-design` 对应参考。
- **自检清单**：按任务类型给出最小检查项，不重复完整验收矩阵。
- **常见错误**：近似表格、私有样式、hover-only、筛选与作用域不一致、忽略窄屏与减少动效等。

### 初始规则清单

| 规则标识 | 约束 | Good / Avoid 示例重点 |
| --- | --- | --- |
| `preset-first` | 先按任务选四档能力清单，只装配启用能力，不因库支持就全部挂载 | Good：基础表只启用排序、列宽与分页；Avoid：基础表初始化选择与批量状态 |
| `shared-table-primitives` | 表壳、列宽、填充列、表尾、浮层与单元格模板只用套件原语 | Good：`TableParts` + `ResizableColgroup`；Avoid：私有 `.xxx-table` 或近似列宽实现 |
| `sorting-and-resize-baseline` | 表头排序与可拖动列宽是带表头数据表的基础配置；无排序语义列不渲染假控件 | Good：按列配置启用排序与 `aria-sort`；Avoid：无排序语义仍画排序图标 |
| `exact-column-widths` | 使用精确列宽与填充列，表头文案不得溢出或与列宽把手重叠 | Good：`headerFitWidth` 与 `ColumnResizer` 安全区；Avoid：固定百分比挤压列宽 |
| `selection-scope-explicit` | 选择与批量动作必须区分本页、当前筛选结果与全部已选，摘要、按钮、请求与确认一致 | Good：按钮写清对象与数量；Avoid：筛选后仍对全量提交却显示筛选计数 |
| `bulk-mode-checkboxes` | 默认隐藏复选框但保留 44px 选择列，批量态与已选常驻；零选中引导浮条禁用动作并说明原因 | Good：`data-bulk-mode` 与引导浮条；Avoid：隐藏时改变列宽或只靠 hover 才能操作 |
| `bulk-dock-adaptive` | 桌面批量条优先单行展示全部动作，放不下收进浮条内“更多”菜单；窄屏保持紧凑摘要与 44px“操作”按钮 | Good：`BulkActionBar` 隐藏测量容器；Avoid：桌面固定两行或始终全收进更多 |
| `sticky-chrome-avoidance` | 吸底表尾、批量条、横向滚动条与 Toast 按实测高度避让，不遮挡最后一行或控件 | Good：`useStickyFooterHeight`；Avoid：写死偏移或互相覆盖 |
| `filter-single-source` | 同一筛选维度只有一个状态源；生效筛选有可移除 chips、结果计数与清除入口 | Good：条件面板与 chips 共用状态；Avoid：工具栏再放同字段常驻下拉 |
| `overlay-focus-contract` | 浮层复用共享 `AnchoredPopover`、`Dialog`、`FilterBottomSheet` 等外壳，支持 Esc/点外关闭与回焦 | Good：`portal` + 回焦触发按钮；Avoid：自写浮层或关闭后焦点丢失 |
| `card-view-parity` | 卡片视图与表格视图保留同等筛选、选择、分页与行操作入口，只挂载一种视图 | Good：断点默认 + 手动覆盖；Avoid：卡片视图缺少批量或操作入口 |
| `semantic-tokens-and-fallbacks` | 只使用语义令牌与共享玻璃预设，提供无模糊、减少透明、高对比与减少动效回退 | Good：`.glass-dock` 统一预设；Avoid：组件内写死颜色或私有 `backdrop-filter` |
| `host-boundary` | 业务数据、统一资源定位符(URL)状态、权限、导出后端与业务字段留在宿主，组件通过 props 与回调接收 | Good：对象名词与动作由宿主注入；Avoid：组件内请求接口或读取业务 store |

### 规则示例格式

实际 skill 中每条规则使用三级标题，标题包含规则标识与短句；先写一句约束，再分别给出 **Good** 与 **Avoid** 代码示例。下面以批量浮条为例展示期望内容。

#### `bulk-dock-adaptive` 桌面批量条放不下时收进“更多”

桌面批量条优先单行展示全部动作；摘要、选择范围、动作与收起放不下时，把宿主动作收进浮条内“更多”菜单，选择范围与收起保持可见。

**Good**

```tsx
<BulkActionBar actions={actions} desktopActions={desktopActions} selectionScope={scope} />
```

**Avoid**

```tsx
<section className="bulk-bar">
  <div className="bulk-row-1">...</div>
  <div className="bulk-row-2">...</div>
</section>
```

### 分发与验证

- 本机：新增 skill 后更新 `skills-for-developer/README.md` 索引，运行 `check-skills.py --no-harness --strict`、`check-links.py` 与 `link-skills.ps1 -Harness all -VerifyOnly`。
- 可用性：用“为某列表新增操作表”与“评审一张工作台表”两类真实任务检查触发、规则命中与完成标准；按 `trigger-eval.md` 做最小对照。
- 变更：规则与 `admin-console-design`、能力清单保持同一术语；修改 skill 前展示 diff 并取得确认后再提交与推送。
- 外部发布：待 `table-kit` 仓库公开与文档站形态确定后，再提供类似 `npx skills add <repo>@table-design` 的安装入口，不预先承诺。
