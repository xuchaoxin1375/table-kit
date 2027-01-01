import type { ReactNode } from "react";
import { resolveTablePreset } from "@table-kit/presets";
import { ActionTablePage, type ActionTablePageProps } from "../action/table-page.js";

export interface WorkbenchTablePageProps<K extends string> extends ActionTablePageProps<K> {
  /** 宿主传入 DisplayPanel，使用 prefs/columns/fit 接线。 */
  displayPanel?: ReactNode;
  /** 宿主传入 FilterConditionsPanel，草稿与生效状态由宿主管理。 */
  conditionsPanel?: ReactNode;
  /** 宿主传入 FilterConditionChips，与条件面板共用同一状态。 */
  conditionChips?: ReactNode;
  /** 宿主传入 FilterGroupTabsPanel，用于窄屏多字段筛选。 */
  filterGroupTabs?: ReactNode;
  /** 宿主传入 FilterExportMenu 或导出菜单。 */
  exportMenu?: ReactNode;
  /** 宿主传入 CardDetailPanel。 */
  cardDetailPanel?: ReactNode;
}

/**
 * 工作台表 recipe：在操作表上增加显示选项、条件层与双入口筛选。
 * 条件层与列头值筛共用 URL/查询状态，筛选结果与动作作用域保持一致。
 */
export function WorkbenchTablePage<K extends string>({
  displayPanel,
  conditionsPanel,
  conditionChips,
  filterGroupTabs,
  exportMenu,
  cardDetailPanel,
  toolbar,
  ...actionProps
}: WorkbenchTablePageProps<K>) {
  const { capabilities } = resolveTablePreset("workbench");
  const workbenchToolbar = (
    <>
      {toolbar}
      {capabilities.includes("displayPanel") ? displayPanel : null}
      {capabilities.includes("conditionFilter") ? conditionsPanel : null}
      {capabilities.includes("filterExportMenu") ? exportMenu : null}
    </>
  );
  return (
    <ActionTablePage
      {...actionProps}
      toolbar={
        <>
          {workbenchToolbar}
          {capabilities.includes("dualFilter") ? conditionChips : null}
          {capabilities.includes("filterGroupTabs") ? filterGroupTabs : null}
          {capabilities.includes("cardDetailPanel") ? cardDetailPanel : null}
        </>
      }
    />
  );
}
