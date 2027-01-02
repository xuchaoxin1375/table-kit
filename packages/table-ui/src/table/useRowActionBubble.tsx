import {
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { focusRowActionBubbleAction, RowActionBubble } from "./RowActionBubble.js";
import type { RowContextMenuEntry, RowContextMenuItem } from "./RowContextMenu.js";

export const ROW_ACTION_BUBBLE_OPEN_DELAY_MS = 150;
export const ROW_ACTION_BUBBLE_CLOSE_DELAY_MS = 180;
export const ROW_ACTION_BUBBLE_BLUR_DELAY_MS = 160;

export type RowActionBubbleSource = "hover" | "focus" | "click";

export interface RowActionBubbleState<T> {
  item: T;
  anchor: HTMLElement;
  source: RowActionBubbleSource;
  focusOnMount: boolean;
  openKey: number;
}

export interface RowActionBubbleTriggerProps {
  "aria-controls": string | undefined;
  "aria-expanded": boolean;
  "aria-haspopup": "menu";
  onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerEnter: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onPointerLeave: (event: ReactPointerEvent<HTMLButtonElement>) => void;
  onFocus: (event: ReactFocusEvent<HTMLButtonElement>) => void;
  onBlur: (event: ReactFocusEvent<HTMLButtonElement>) => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
  onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
}

export interface UseRowActionBubbleOptions<T> {
  /** 气泡动作列表；提示行自带唯一分组线，分隔项会被统一过滤。 */
  items: (item: T) => readonly RowContextMenuEntry[];
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  hint: string | ((item: T) => string);
  enabled?: boolean;
  /** 当前可见行键集合；翻页、筛选或切换数据后自动收起指向不可见行的气泡。 */
  visibleKeys?: readonly string[];
  /** 右键菜单等互斥浮层的目标键；非空时收起气泡。 */
  contextTargetKey?: string | null;
  /** 名称按钮被点击（非触屏气泡展开路径）时调用，宿主用于打开详情/编辑等。 */
  onRowClick?: (item: T) => void;
  /** 气泡动作执行后的宿主通知；动作自身的 onSelect 会先被调用。 */
  onActionSelected?: (item: T, entry: RowContextMenuItem) => void;
  /** 是否允许展示气泡；默认在原生 dialog 打开时不再弹出。 */
  canShow?: () => boolean;
}

export interface UseRowActionBubbleResult<T> {
  actionBubble: RowActionBubbleState<T> | null;
  bubbleId: string;
  isOpen: (item: T) => boolean;
  triggerProps: (item: T) => RowActionBubbleTriggerProps;
  bubbleNode: ReactNode;
  /** 主动收起气泡；宿主在行点击、右键或打开其他浮层前调用。 */
  close: (restoreFocus?: boolean) => void;
}

/**
 * 首列名称悬停/聚焦快捷操作气泡的共享交互控制器：
 * - 精确指针悬停 150ms 打开、移出/移入气泡之间保留 180ms 缓冲、失焦保留 160ms；
 * - 键盘 Tab 聚焦（`:focus-visible`）立即打开，ArrowUp/ArrowDown 可从触发器进入气泡；
 * - 触屏点按名称切换气泡并聚焦首个动作，非触屏点击仍走宿主行点击；
 * - 与右键菜单互斥，关闭/选择动作后回焦触发按钮且不因回焦重开；
 * - 仅负责交互与呈现接线，动作、标签、业务回调与可见行都由宿主传入。
 */
export function useRowActionBubble<T>({
  items,
  getKey,
  getLabel,
  hint,
  enabled = true,
  visibleKeys,
  contextTargetKey,
  onRowClick,
  onActionSelected,
  canShow,
}: UseRowActionBubbleOptions<T>): UseRowActionBubbleResult<T> {
  const bubbleId = useId();
  const [actionBubble, setActionBubble] = useState<RowActionBubbleState<T> | null>(null);
  const optionsRef = useRef({
    items,
    getKey,
    getLabel,
    hint,
    enabled,
    visibleKeys,
    onRowClick,
    onActionSelected,
    canShow,
  });
  optionsRef.current = {
    items,
    getKey,
    getLabel,
    hint,
    enabled,
    visibleKeys,
    onRowClick,
    onActionSelected,
    canShow,
  };
  const actionBubbleRef = useRef<RowActionBubbleState<T> | null>(null);
  const anchorRef = useRef<HTMLElement | null>(null);
  const hoverOpenTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const sequenceRef = useRef(0);
  const suppressFocusRef = useRef<HTMLElement | null>(null);
  const lastPointerTypeRef = useRef("mouse");
  const visibleKeysSignature = visibleKeys ? visibleKeys.join("\u0000") : "";

  useEffect(
    () => () => {
      if (hoverOpenTimerRef.current !== null) window.clearTimeout(hoverOpenTimerRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!enabled && actionBubbleRef.current) closeActionBubble(false);
    // biome-ignore lint/correctness/useExhaustiveDependencies: 仅在启用状态变化时收起气泡
  }, [enabled]);

  useEffect(() => {
    const current = actionBubbleRef.current;
    if (!current) return;
    const { visibleKeys: keys, getKey: keyOf } = optionsRef.current;
    if (keys && !keys.includes(keyOf(current.item))) closeActionBubble(false);
    // biome-ignore lint/correctness/useExhaustiveDependencies: 以可见行签名作为行集合变化信号
  }, [visibleKeysSignature]);

  useEffect(() => {
    if (contextTargetKey) closeActionBubble(false);
    // biome-ignore lint/correctness/useExhaustiveDependencies: 右键菜单等互斥浮层打开时收起气泡
  }, [contextTargetKey]);

  function clearHoverOpenTimer() {
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
  }

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function clearBubbleTimers() {
    clearHoverOpenTimer();
    clearCloseTimer();
  }

  function canShowActionBubble() {
    const custom = optionsRef.current.canShow;
    if (custom) return custom();
    return document.querySelector("dialog[open]") === null;
  }

  function updateActionBubble(next: RowActionBubbleState<T> | null) {
    actionBubbleRef.current = next;
    anchorRef.current = next?.anchor ?? null;
    setActionBubble(next);
  }

  function suppressNextFocusOpen(anchor: HTMLElement) {
    suppressFocusRef.current = anchor;
    window.setTimeout(() => {
      if (suppressFocusRef.current === anchor) suppressFocusRef.current = null;
    }, 0);
  }

  function closeActionBubble(restoreFocus = false) {
    clearBubbleTimers();
    const current = actionBubbleRef.current;
    updateActionBubble(null);
    if (restoreFocus && current?.anchor?.isConnected) {
      suppressNextFocusOpen(current.anchor);
      current.anchor.focus({ preventScroll: true });
    }
  }

  function requestCloseActionBubble(restoreFocus: boolean) {
    if (!restoreFocus) {
      closeActionBubble(false);
      return;
    }
    const current = actionBubbleRef.current;
    const active = document.activeElement;
    const bubbleElement = document.getElementById(bubbleId);
    const focusInside =
      active instanceof HTMLElement &&
      Boolean(
        (bubbleElement && bubbleElement.contains(active)) ||
          (current?.anchor && (current.anchor === active || current.anchor.contains(active))),
      );
    closeActionBubble(focusInside);
  }

  function openActionBubble(
    item: T,
    anchor: HTMLElement,
    source: RowActionBubbleSource,
    focusOnMount = false,
  ) {
    if (!optionsRef.current.enabled) return;
    clearBubbleTimers();
    sequenceRef.current += 1;
    updateActionBubble({
      item,
      anchor,
      source,
      focusOnMount,
      openKey: sequenceRef.current,
    });
  }

  function scheduleActionBubbleClose(delay = ROW_ACTION_BUBBLE_CLOSE_DELAY_MS) {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      closeActionBubble(false);
    }, delay);
  }

  function handleNamePointerEnter(
    item: T,
    anchor: HTMLElement,
    event: ReactPointerEvent<HTMLButtonElement>,
  ) {
    if (!optionsRef.current.enabled || event.pointerType === "touch" || !canShowActionBubble()) {
      return;
    }
    clearCloseTimer();
    if (actionBubbleRef.current?.anchor === anchor) return;
    clearHoverOpenTimer();
    hoverOpenTimerRef.current = window.setTimeout(() => {
      hoverOpenTimerRef.current = null;
      if (!canShowActionBubble() || !anchor.isConnected) return;
      openActionBubble(item, anchor, "hover", false);
    }, ROW_ACTION_BUBBLE_OPEN_DELAY_MS);
  }

  function handleNamePointerLeave(anchor: HTMLElement) {
    clearHoverOpenTimer();
    const current = actionBubbleRef.current;
    if (current?.anchor === anchor && current.source === "hover") {
      scheduleActionBubbleClose();
    }
  }

  function handleNameFocus(
    item: T,
    anchor: HTMLElement,
    event: ReactFocusEvent<HTMLButtonElement>,
  ) {
    if (suppressFocusRef.current === anchor || !canShowActionBubble()) return;
    if (!event.currentTarget.matches(":focus-visible")) return;
    if (actionBubbleRef.current?.anchor === anchor) return;
    openActionBubble(item, anchor, "focus", false);
  }

  function handleNameBlur(anchor: HTMLElement) {
    const current = actionBubbleRef.current;
    if (current?.anchor === anchor && current.source === "focus") {
      scheduleActionBubbleClose(ROW_ACTION_BUBBLE_BLUR_DELAY_MS);
    }
  }

  function handleNameKeyDown(
    item: T,
    anchor: HTMLElement,
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) {
    const current = actionBubbleRef.current;
    if (current?.anchor === anchor) {
      if (event.key === "Tab" || event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        event.stopPropagation();
        focusRowActionBubbleAction(event.shiftKey || event.key === "ArrowUp" ? "last" : "first");
      }
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      openActionBubble(item, anchor, "click", true);
    }
  }

  function handleNameClick(item: T, event: ReactMouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    const anchor = event.currentTarget;
    const isTouchClick = event.detail !== 0 && lastPointerTypeRef.current === "touch";
    if (isTouchClick) {
      if (actionBubbleRef.current?.anchor === anchor) closeActionBubble(false);
      else openActionBubble(item, anchor, "click", true);
      return;
    }
    closeActionBubble(false);
    optionsRef.current.onRowClick?.(item);
  }

  function handleBubblePointerEnter() {
    clearCloseTimer();
  }

  function handleBubblePointerLeave() {
    if (actionBubbleRef.current?.source === "hover") scheduleActionBubbleClose();
  }

  function handleBubbleSelect(entry: RowContextMenuItem) {
    const current = actionBubbleRef.current;
    clearBubbleTimers();
    updateActionBubble(null);
    if (current?.anchor?.isConnected) {
      suppressNextFocusOpen(current.anchor);
      current.anchor.focus({ preventScroll: true });
    }
    entry.onSelect?.();
    if (current) optionsRef.current.onActionSelected?.(current.item, entry);
  }

  function isOpen(item: T) {
    return actionBubble !== null && getKey(actionBubble.item) === getKey(item);
  }

  function triggerProps(item: T): RowActionBubbleTriggerProps {
    const open = isOpen(item);
    return {
      "aria-controls": open ? bubbleId : undefined,
      "aria-expanded": open,
      "aria-haspopup": "menu",
      onPointerDown: (event) => {
        lastPointerTypeRef.current = event.pointerType;
      },
      onPointerEnter: (event) => handleNamePointerEnter(item, event.currentTarget, event),
      onPointerLeave: (event) => handleNamePointerLeave(event.currentTarget),
      onFocus: (event) => handleNameFocus(item, event.currentTarget, event),
      onBlur: (event) => handleNameBlur(event.currentTarget),
      onKeyDown: (event) => handleNameKeyDown(item, event.currentTarget, event),
      onClick: (event) => handleNameClick(item, event),
    };
  }

  let bubbleNode: ReactNode = null;
  if (enabled && actionBubble) {
    const entries = items(actionBubble.item).filter((entry) => entry.kind !== "separator");
    const hintText = typeof hint === "function" ? hint(actionBubble.item) : hint;
    bubbleNode = (
      <RowActionBubble
        key={actionBubble.openKey}
        id={bubbleId}
        anchorRef={anchorRef}
        targetLabel={getLabel(actionBubble.item)}
        hint={hintText}
        items={entries}
        focusOnMount={actionBubble.focusOnMount}
        onSelectItem={handleBubbleSelect}
        onClose={requestCloseActionBubble}
        onPointerEnter={handleBubblePointerEnter}
        onPointerLeave={handleBubblePointerLeave}
        onFocus={clearCloseTimer}
        onBlur={() => scheduleActionBubbleClose(ROW_ACTION_BUBBLE_BLUR_DELAY_MS)}
      />
    );
  }

  return {
    actionBubble,
    bubbleId,
    isOpen,
    triggerProps,
    bubbleNode,
    close: closeActionBubble,
  };
}
