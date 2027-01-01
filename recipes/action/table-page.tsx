import type { ComponentProps, ReactNode } from "react";
import { resolveTablePreset } from "@table-kit/presets";
import {
  BulkActionBar,
  BulkActionTrigger,
  SelectionScopeMenu,
  SelectionScopeTrigger,
  ViewModeToggle,
} from "@table-kit/ui";
import { RecipeTableShell, type RecipeTableShellProps } from "../shared/RecipeTableShell.js";

export interface ActionTablePageProps<K extends string> extends RecipeTableShellProps<K> {
  bulkMode: {
    active: boolean;
    trigger: ComponentProps<typeof BulkActionTrigger>;
    bar?: ComponentProps<typeof BulkActionBar>;
    scopeTrigger?: ComponentProps<typeof SelectionScopeTrigger>;
    scopeMenu?: ComponentProps<typeof SelectionScopeMenu>;
    onCollapse?: () => void;
  };
  viewToggle?: ComponentProps<typeof ViewModeToggle>;
  cards?: ReactNode;
  rowMenu?: ReactNode;
}

/**
 * 操作表 recipe：在查找表上增加批量模式、选择范围与视图切换。
 * 桌面批量条优先单行展示动作，放不下时由 BulkActionBar 收进浮条内“更多”菜单。
 */
export function ActionTablePage<K extends string>({
  bulkMode,
  viewToggle,
  cards,
  rowMenu,
  toolbar,
  overlay,
  ...shell
}: ActionTablePageProps<K>) {
  const { capabilities } = resolveTablePreset("action");
  const actionToolbar = (
    <>
      {toolbar}
      {capabilities.includes("toolbarTiers") && viewToggle ? (
        <ViewModeToggle {...viewToggle} />
      ) : null}
      {capabilities.includes("bulkMode") ? <BulkActionTrigger {...bulkMode.trigger} /> : null}
    </>
  );
  return (
    <>
      {cards}
      <RecipeTableShell
        {...shell}
        toolbar={actionToolbar}
        overlay={
          <>
            {bulkMode.active && bulkMode.bar && capabilities.includes("bulkMode") ? (
              <BulkActionBar {...bulkMode.bar} onCollapse={bulkMode.onCollapse} />
            ) : null}
            {bulkMode.scopeTrigger && capabilities.includes("bulkSelectionScope") ? (
              <SelectionScopeTrigger {...bulkMode.scopeTrigger} />
            ) : null}
            {bulkMode.scopeMenu && capabilities.includes("bulkSelectionScope") ? (
              <SelectionScopeMenu {...bulkMode.scopeMenu} />
            ) : null}
            {capabilities.includes("rowContextMenu") ? rowMenu : null}
            {overlay}
          </>
        }
      />
    </>
  );
}
