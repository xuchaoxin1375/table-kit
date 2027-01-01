import type { ReactNode } from "react";
import { resolveTablePreset } from "@table-kit/presets";
import { RecipeTableShell, type RecipeTableShellProps } from "../shared/RecipeTableShell.js";

export interface LookupTablePageProps<K extends string> extends RecipeTableShellProps<K> {
  query: string;
  onQueryChange: (value: string) => void;
  searchLabel?: string;
  /** 宿主传入生效条件 chips，例如 FilterConditionChips。 */
  filterChips?: ReactNode;
  /** 宿主传入列头值筛浮层，例如 ColumnFilterPopover 或 FilterGroupTabsPanel。 */
  columnFilter?: ReactNode;
}

/**
 * 查找表 recipe：在基础表上增加搜索与单一筛选入口。
 * 筛选状态只保留一个来源；不要把同字段筛选摊成工具栏常驻下拉。
 */
export function LookupTablePage<K extends string>({
  query,
  onQueryChange,
  searchLabel = "搜索",
  filterChips,
  columnFilter,
  ...shell
}: LookupTablePageProps<K>) {
  const { capabilities } = resolveTablePreset("lookup");
  const toolbar = (
    <div className="toolbar">
      {capabilities.includes("search") ? (
        <label className="search-field">
          <span className="sr-only">{searchLabel}</span>
          <input
            type="search"
            value={query}
            placeholder={searchLabel}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </label>
      ) : null}
      {capabilities.includes("columnFilter") ? columnFilter : null}
      {filterChips}
    </div>
  );
  return <RecipeTableShell {...shell} toolbar={toolbar} />;
}
