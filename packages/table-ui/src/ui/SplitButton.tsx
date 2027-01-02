import {
  type AnimationEvent as ReactAnimationEvent,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useHoverOpenMenu } from "../lib/use-hover-open-menu.js";
import { Icon, type IconName } from "./Icon.js";

const SPLIT_MENU_EXIT_FALLBACK_MS = 140;

type SplitMenuPosition = {
  top: number;
  left: number;
  arrowX: number;
  placement: "top" | "bottom";
};

export type SplitButtonMenuItem = {
  id: string;
  label: string;
  description?: string;
  icon?: IconName;
  badge?: string;
  onSelect: () => void;
};

export type SplitButtonProps = {
  label: ReactNode;
  icon?: IconName;
  onPrimary: () => void;
  items: readonly SplitButtonMenuItem[];
  menuLabel: string;
  menuTitle?: string;
  menuPlacement?: "top" | "bottom";
  className?: string;
  buttonClassName?: string;
  primaryTitle?: string;
  disabled?: boolean;
  /** 悬停尾部箭头按钮延迟自动展开菜单（默认 true）；点击/键盘与触屏不受影响。 */
  hoverOpen?: boolean;
};

export function SplitButton({
  label,
  icon,
  onPrimary,
  items,
  menuLabel,
  menuTitle,
  menuPlacement = "bottom",
  className,
  buttonClassName = "btn-secondary",
  primaryTitle,
  disabled = false,
  hoverOpen = true,
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [closing, setClosing] = useState(false);
  const [menuPosition, setMenuPosition] = useState<SplitMenuPosition | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pendingFocusRef = useRef<number | null>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const menuMountedRef = useRef(menuMounted);
  menuMountedRef.current = menuMounted;
  const closingRef = useRef(closing);
  closingRef.current = closing;
  const unmountTimerRef = useRef<number | null>(null);
  const menuId = useId();
  const hoverMenu = useHoverOpenMenu({
    open,
    onOpenChange: (next) => {
      if (next) openMenu(null);
      else closeMenu();
    },
    enabled: hoverOpen && !disabled,
    canOpen: () => items.length > 0,
  });

  function clearUnmountTimer() {
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }

  function openMenu(focusIndex: number | null) {
    clearUnmountTimer();
    pendingFocusRef.current = focusIndex;
    setMenuMounted(true);
    setClosing(false);
    setOpen(true);
  }

  function closeMenu() {
    if (!openRef.current) return;
    hoverMenu.reset();
    setOpen(false);
    if (!menuMountedRef.current) {
      setClosing(false);
      setMenuMounted(false);
      return;
    }
    setClosing(true);
    clearUnmountTimer();
    unmountTimerRef.current = window.setTimeout(() => {
      unmountTimerRef.current = null;
      if (openRef.current) return;
      setClosing(false);
      setMenuMounted(false);
    }, SPLIT_MENU_EXIT_FALLBACK_MS);
  }

  useLayoutEffect(() => {
    if (!menuMounted) {
      setMenuPosition(null);
      return;
    }
    function updateMenuPosition() {
      const toggle = toggleRef.current;
      const menu = menuRef.current;
      if (!toggle || !menu) return;
      const rect = toggle.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const viewportHeight = window.innerHeight;
      const menuWidth = menu.offsetWidth || 208;
      const menuHeight = menu.offsetHeight || 0;
      const margin = 8;
      const left = Math.min(
        Math.max(rect.right - menuWidth, margin),
        Math.max(margin, viewportWidth - menuWidth - margin),
      );
      const arrowX = Math.min(
        Math.max(rect.left + rect.width / 2 - left, 16),
        Math.max(16, menuWidth - 16),
      );
      let placement = menuPlacement;
      let top = placement === "top" ? rect.top - 8 - menuHeight : rect.bottom + 6;
      if (placement === "top" && top < margin) {
        placement = "bottom";
        top = rect.bottom + 6;
      } else if (
        placement === "bottom" &&
        top + menuHeight > viewportHeight - margin &&
        rect.top - 8 - menuHeight >= margin
      ) {
        placement = "top";
        top = rect.top - 8 - menuHeight;
      }
      top = Math.min(Math.max(top, margin), Math.max(margin, viewportHeight - menuHeight - margin));
      setMenuPosition((previous) =>
        previous &&
        previous.top === top &&
        previous.left === left &&
        previous.arrowX === arrowX &&
        previous.placement === placement
          ? previous
          : { top, left, arrowX, placement },
      );
    }
    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);
    // 菜单宽度随内容自适应，内容或字体变化时重新测量并保持贴靠触发按钮。
    const menu = menuRef.current;
    const observer =
      menu && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateMenuPosition())
        : null;
    if (menu) observer?.observe(menu);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [menuMounted, menuPlacement]);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (!containerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        closeMenu();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeMenu();
      toggleRef.current?.focus();
    }
    function handleFocusIn(event: FocusEvent) {
      const target = event.target as Node;
      if (!containerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        closeMenu();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [open]);

  useEffect(() => {
    if (disabled && open) closeMenu();
  }, [disabled, open]);

  useEffect(
    () => () => {
      if (unmountTimerRef.current !== null) window.clearTimeout(unmountTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!open || !menuPosition || pendingFocusRef.current === null) return;
    const index = pendingFocusRef.current;
    pendingFocusRef.current = null;
    itemRefs.current[index]?.focus();
  }, [open, menuPosition]);

  function focusItem(index: number) {
    const count = items.length;
    if (count === 0) return;
    const normalized = ((index % count) + count) % count;
    itemRefs.current[normalized]?.focus();
  }

  function openWithFocus(index: number) {
    hoverMenu.markPinned();
    openMenu(index);
  }

  function choose(item: SplitButtonMenuItem) {
    closeMenu();
    item.onSelect();
  }

  function handleToggleClick() {
    if (open) {
      if (hoverMenu.promoteHoverToPinned()) {
        focusItem(0);
        return;
      }
      closeMenu();
      return;
    }
    openWithFocus(0);
  }

  function handleToggleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      hoverMenu.markPinned();
      if (open) focusItem(0);
      else openWithFocus(0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      hoverMenu.markPinned();
      if (open) focusItem(items.length - 1);
      else openWithFocus(items.length - 1);
    }
  }

  function handleMenuAnimationEnd(event: ReactAnimationEvent<HTMLDivElement>) {
    if (!closingRef.current || event.target !== event.currentTarget) return;
    if (event.animationName !== "popover-out") return;
    clearUnmountTimer();
    setClosing(false);
    setMenuMounted(false);
  }

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const active = document.activeElement;
    const currentIndex = itemRefs.current.indexOf(
      active instanceof HTMLButtonElement ? active : null,
    );
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusItem(currentIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusItem(currentIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusItem(items.length - 1);
    }
  }

  return (
    <div className={className ? `split-btn ${className}` : "split-btn"} ref={containerRef}>
      <button
        className={`btn ${buttonClassName} split-btn-main`}
        type="button"
        title={primaryTitle}
        disabled={disabled}
        onClick={() => {
          closeMenu();
          onPrimary();
        }}
      >
        {icon ? <Icon name={icon} size={15} /> : null}
        {label}
      </button>
      <button
        ref={toggleRef}
        className={`btn ${buttonClassName} split-btn-toggle`}
        type="button"
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={menuTitle ?? menuLabel}
        disabled={disabled}
        onClick={handleToggleClick}
        onKeyDown={handleToggleKeyDown}
        onPointerEnter={hoverMenu.triggerPointerEnter}
        onPointerLeave={hoverMenu.triggerPointerLeave}
      >
        <Icon name="chevronDown" size={14} />
      </button>
      {menuMounted && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              className={`split-btn-menu glass-panel split-btn-menu-${menuPosition?.placement ?? menuPlacement}`}
              id={menuId}
              role="menu"
              aria-label={menuLabel}
              data-state={closing ? "closing" : "open"}
              aria-hidden={closing || undefined}
              inert={closing || undefined}
              style={
                (menuPosition
                  ? {
                      top: menuPosition.top,
                      left: menuPosition.left,
                      right: "auto",
                      bottom: "auto",
                      "--popover-arrow-x": `${menuPosition.arrowX}px`,
                    }
                  : { top: 0, left: 0, right: "auto", bottom: "auto", visibility: "hidden" }) as CSSProperties
              }
              onAnimationEnd={handleMenuAnimationEnd}
              onPointerEnter={hoverMenu.menuPointerEnter}
              onPointerLeave={hoverMenu.menuPointerLeave}
              onFocus={hoverMenu.menuFocus}
              onKeyDown={handleMenuKeyDown}
            >
              <span className="popover-arrow glass-panel-arrow" aria-hidden="true" />
              {items.map((item, index) => (
                <button
                  key={item.id}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                  className="split-btn-menu-item"
                  type="button"
                  role="menuitem"
                  onClick={() => choose(item)}
                >
                  {item.icon ? <Icon name={item.icon} size={15} /> : null}
                  <span className="split-btn-menu-copy">
                    <span className="split-btn-menu-label">
                      {item.label}
                      {item.badge ? (
                        <span className="split-btn-menu-badge">{item.badge}</span>
                      ) : null}
                    </span>
                    {item.description ? (
                      <span className="split-btn-menu-desc">{item.description}</span>
                    ) : null}
                  </span>
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
