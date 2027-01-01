import { resolveTablePreset } from "@table-kit/presets";
import { RecipeTableShell, type RecipeTableShellProps } from "../shared/RecipeTableShell.js";

/**
 * 基础表 recipe：只读预览、摘要列表。
 * 复制 shared/RecipeTableShell.tsx 与本文件后替换 columns、rows、分页与排序回调。
 */
export function BasicTablePage<K extends string>(props: RecipeTableShellProps<K>) {
  const { capabilities } = resolveTablePreset("basic");
  return (
    <RecipeTableShell
      {...props}
      allowSorting={capabilities.includes("sorting")}
      allowColumnResize={capabilities.includes("columnResize")}
    />
  );
}
