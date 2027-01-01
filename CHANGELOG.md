## 变更记录

### 0.3.1 — 2027-01-02

- 通过 GitHub Actions Trusted Publishing 发布 0.3.1，验证 OIDC 发布流程与 provenance 生成；无功能变更。

### 0.3.0 — 2027-01-02

- 发布包名统一为 `table-kit-core`、`table-kit-ui`、`table-kit-presets`，补充 MIT 许可、包级 README、仓库元数据与公开 npm 发布配置。
- 样式补齐共享玻璃预设、`ToolbarMoreSheet`、`TableOverlayScrollbars` 与表尾滚动条槽位样式；默认令牌改为零优先级 `:where(:root)` 并补充 `data-theme="dark"` 深色令牌。
- 迁移 `domain-dashboard` 剩余通用原语：`ActionLimitButton`、`RowActionBubble`、`CardListOptions`、`CardDisplayModeToggle` 文案对齐、`CardDetailPanel` 字段/徽标/动作 API、`FilterConditionsPanel` 值提示与 `FilterConditionChips` 自定义摘要。
- `table-core` 条件筛选模型支持自定义操作符联合类型；`FilterConditionsPanel` 与 `FilterConditionChips` 透传该类型，兼容宿主仅使用部分操作符的 spec。
- 同步最新列宽自适应实现（骨架行、离屏克隆样式清理、`aria-labelledby` 清理）并补齐新迁移组件的包内样式。
- `CardDetailPanel` 支持 `fields`、`badges`、`actions` 与可选 `children`；示例宿主同步到新动作 API。

### 0.2.1 — 2027-01-01

- 迁移 `ToolbarMoreSheet`、`RowContextMenu`、`DisplayPanel`、`Dialog`、筛选浮层与 `TableOverlayScrollbars` 等复杂原语；新增滚动几何纯函数与 `0.2.1` 本地打包产物。

### 0.2.0 — 2027-01-01

- 补充批量浮条菜单上方展开、选择范围菜单与锚定气泡刷新能力，并更新本地 vendored 包。
