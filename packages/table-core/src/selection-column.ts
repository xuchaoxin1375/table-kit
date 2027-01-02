export type SelectionColumnMode = "reserved" | "on-demand";

/**
 * 选择列显隐策略：
 * - reserved：始终渲染 44px 选择列并保留占位，批量态进出时不改变首列位置；非批量态也常驻显示表头/行复选框（避免空列占位）。
 * - on-demand：仅批量态激活时渲染选择列，默认态不保留空白选择列；进入批量态时选择列出现，退出后移除。
 */
export function shouldShowSelectionColumn({
  mode,
  batchActive,
}: {
  mode: SelectionColumnMode;
  batchActive: boolean;
}): boolean {
  return mode === "reserved" || batchActive;
}

/**
 * 首列内联复选框显隐策略：仅 `on-demand` 且非批量态时，把临时复选框挂载到第一列内容上，
 * 由共享样式在悬停/聚焦/选中时显示并让该行内容局部右移；它不占列宽，也不改变列宽/表头几何。
 */
export function shouldShowInlineSelection({
  mode,
  batchActive,
}: {
  mode: SelectionColumnMode;
  batchActive: boolean;
}): boolean {
  return mode === "on-demand" && !batchActive;
}
