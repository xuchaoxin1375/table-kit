## 示例样张

本目录存放 `apps/workbench` 四档演示的静态样张，供根 README、recipes 使用说明与发布页面预览。在线可交互版本见 [四档表格演示](https://xuchaoxin1375.github.io/table-kit/)；部署流水线会把本目录图片复制到演示站点的 `showcase/` 路径，README 与 recipes 引用该路径，避免依赖 `raw.githubusercontent.com` 的可用性。

| 文件 | 档位 | 展示内容 |
| --- | --- | --- |
| `demo-basic.png` | 基础表 | 语义表格、排序、列宽、分页、吸底表尾、横向代理滚动条与状态 |
| `demo-lookup.png` | 查找表 | 搜索、列头值筛、筛选 chips 与横向代理滚动条 |
| `demo-action.png` | 操作表 | 选择列、批量入口、粘性操作列、右键菜单与横向代理滚动条 |
| `demo-workbench.png` | 工作台表 | 显示选项、条件层、筛选导出、独立滚动视口与吸底表尾 |

采集状态统一为 1280×900 视口、1x 像素密度、浅色主题、默认每页 10 条、`ready` 数据状态、毛玻璃开启与滚动条轨道显示；页面包含演示页头、档位切换、典型场景与工具栏，业务项目接入时不复制这些外壳与演示数据。

更新时先构建并预览工作台：

```bash
pnpm --filter table-kit-workbench build
pnpm --filter table-kit-workbench preview --host 127.0.0.1 --port 4179
```

打开 `http://127.0.0.1:4179/`，切到对应档位，等待过渡结束后把指针移出控件并移除焦点再截图。保持上述视口、分页与数据状态，不截加载中、错误或空态；若演示页头或控件布局变化，同时更新本目录样张与引用它的文档。
