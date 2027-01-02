import { type PointerEvent as ReactPointerEvent, useEffect, useRef } from "react";

export const HOVER_MENU_OPEN_DELAY_MS = 150;
export const HOVER_MENU_CLOSE_DELAY_MS = 180;

export type HoverMenuOpenSource = "hover" | "trigger";

export interface UseHoverOpenMenuOptions {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enabled?: boolean;
  openDelayMs?: number;
  closeDelayMs?: number;
  /** 打开前额外校验（例如触屏/窄屏抽屉场景或空菜单不展开）。 */
  canOpen?: () => boolean;
  /** 关闭前额外校验（例如焦点仍在菜单内时不收起）。 */
  canClose?: () => boolean;
}

export interface HoverMenuController {
  triggerPointerEnter: (event: ReactPointerEvent<HTMLElement>) => void;
  triggerPointerLeave: (event?: ReactPointerEvent<HTMLElement>) => void;
  menuPointerEnter: (event?: ReactPointerEvent<HTMLElement>) => void;
  menuPointerLeave: (event?: ReactPointerEvent<HTMLElement>) => void;
  /** 焦点进入菜单后取消悬停收起并转为固定展开。 */
  menuFocus: () => void;
  /** 悬停展开后点击触发器时转为固定展开；返回 true 表示已转为固定。 */
  promoteHoverToPinned: () => boolean;
  /** 标记由点击/键盘等非悬停方式展开。 */
  markPinned: () => void;
  /** 清理计时器与来源标记。 */
  reset: () => void;
  isHoverOpen: () => boolean;
}

/**
 * 菜单式下拉的共享悬停展开控制器：
 * - 仅精确指针（mouse）在触发区域悬停 `openDelayMs` 后自动展开，不抢焦点；
 * - 指针移入菜单保持展开；离开触发区域或菜单后 `closeDelayMs` 收起；
 * - 焦点进入菜单或点击触发器后转为固定展开，不再随鼠标移出关闭；
 * - 点击/键盘路径由宿主调用 `markPinned`/`promoteHoverToPinned` 协调。
 * 适用于 SplitButton 与同类菜单按钮；表单/筛选等复杂面板可按需不启用。
 */
export function useHoverOpenMenu({
  open,
  onOpenChange,
  enabled = true,
  openDelayMs = HOVER_MENU_OPEN_DELAY_MS,
  closeDelayMs = HOVER_MENU_CLOSE_DELAY_MS,
  canOpen,
  canClose,
}: UseHoverOpenMenuOptions): HoverMenuController {
  const openRef = useRef(open);
  openRef.current = open;
  const optionsRef = useRef({ enabled, openDelayMs, closeDelayMs, canOpen, canClose, onOpenChange });
  optionsRef.current = { enabled, openDelayMs, closeDelayMs, canOpen, canClose, onOpenChange };
  const sourceRef = useRef<HoverMenuOpenSource | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  function clearOpenTimer() {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }

  function clearCloseTimer() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function clearTimers() {
    clearOpenTimer();
    clearCloseTimer();
  }

  useEffect(() => {
    if (open) return;
    clearTimers();
    sourceRef.current = null;
  }, [open]);

  useEffect(() => {
    if (enabled) return;
    clearTimers();
    if (sourceRef.current === "hover") sourceRef.current = null;
  }, [enabled]);

  useEffect(
    () => () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    },
    [],
  );

  function scheduleClose() {
    clearCloseTimer();
    const delay = optionsRef.current.closeDelayMs;
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      const options = optionsRef.current;
      if (!options.enabled || !openRef.current || sourceRef.current !== "hover") return;
      if (options.canClose && !options.canClose()) return;
      sourceRef.current = null;
      options.onOpenChange(false);
    }, delay);
  }

  function isHoverOpen() {
    return openRef.current && sourceRef.current === "hover";
  }

  function triggerPointerEnter(event: ReactPointerEvent<HTMLElement>) {
    if (!optionsRef.current.enabled || event.pointerType !== "mouse") return;
    clearCloseTimer();
    if (openRef.current) return;
    clearOpenTimer();
    openTimerRef.current = window.setTimeout(() => {
      openTimerRef.current = null;
      const options = optionsRef.current;
      if (!options.enabled || openRef.current) return;
      if (options.canOpen && !options.canOpen()) return;
      sourceRef.current = "hover";
      options.onOpenChange(true);
    }, optionsRef.current.openDelayMs);
  }

  function triggerPointerLeave(event?: ReactPointerEvent<HTMLElement>) {
    if (event && event.pointerType !== "mouse") return;
    clearOpenTimer();
    if (openRef.current && sourceRef.current === "hover") scheduleClose();
  }

  function menuPointerEnter(event?: ReactPointerEvent<HTMLElement>) {
    if (event && event.pointerType !== "mouse") return;
    clearCloseTimer();
  }

  function menuPointerLeave(event?: ReactPointerEvent<HTMLElement>) {
    if (event && event.pointerType !== "mouse") return;
    if (openRef.current && sourceRef.current === "hover") scheduleClose();
  }

  function menuFocus() {
    clearTimers();
    if (openRef.current && sourceRef.current === "hover") sourceRef.current = "trigger";
  }

  function promoteHoverToPinned() {
    if (!openRef.current || sourceRef.current !== "hover") return false;
    clearTimers();
    sourceRef.current = "trigger";
    return true;
  }

  function markPinned() {
    clearTimers();
    sourceRef.current = "trigger";
  }

  function reset() {
    clearTimers();
    sourceRef.current = null;
  }

  return {
    triggerPointerEnter,
    triggerPointerLeave,
    menuPointerEnter,
    menuPointerLeave,
    menuFocus,
    promoteHoverToPinned,
    markPinned,
    reset,
    isHoverOpen,
  };
}
