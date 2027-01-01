import { type RefObject, useEffect, useState } from "react";
import {
  DEFAULT_TOOLBAR_TIER_THRESHOLDS,
  resolveToolbarTier,
  type ToolbarTier,
  type ToolbarTierThresholds,
} from "@table-kit/core";

/**
 * 按工具栏容器的实际像素宽度分档，而非按视口宽度猜测：
 * 侧栏折叠、弹窗内嵌或双列布局变化时，容器变宽才露出更多行内动作。
 */
export function useToolbarTier(
  ref: RefObject<HTMLElement | null>,
  thresholds: ToolbarTierThresholds = DEFAULT_TOOLBAR_TIER_THRESHOLDS,
): ToolbarTier {
  const [tier, setTier] = useState<ToolbarTier>("compact");
  const [element, setElement] = useState<HTMLElement | null>(null);
  const { medium, wide } = thresholds;

  // 页面在数据加载完成后才挂载工具栏，ref.current 可能在首轮 effect 之后才出现；
  // 每次提交后同步实际节点，节点或阈值变化时再建立 ResizeObserver。
  useEffect(() => {
    const current = ref.current;
    setElement((previous) => (previous === current ? previous : current));
  });

  useEffect(() => {
    if (!element) return;
    const activeThresholds = { medium, wide };
    const update = () => setTier(resolveToolbarTier(element.clientWidth, activeThresholds));
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, medium, wide]);

  return tier;
}
