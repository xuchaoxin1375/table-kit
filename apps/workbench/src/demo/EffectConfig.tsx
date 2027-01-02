import {
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  AnchoredPopover,
  FilterBottomSheet,
  Icon,
  type PopoverDismissReason,
} from "table-kit-ui";

export interface DemoEffectItem {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  disabledReason?: string;
}

function EffectSwitchList({
  baseId,
  items,
}: {
  baseId: string;
  items: readonly DemoEffectItem[];
}) {
  if (items.length === 0) {
    return <p className="demo-effect-empty">当前档位没有可配置的表格效果。</p>;
  }
  return (
    <div className="demo-effect-rows">
      {items.map((item) => {
        const labelId = `${baseId}-${item.id}-label`;
        const descId = `${baseId}-${item.id}-desc`;
        const description =
          item.disabled && item.disabledReason ? item.disabledReason : item.description;
        return (
          <label
            key={item.id}
            className={`demo-effect-row${item.disabled ? " is-disabled" : ""}`}
          >
            <span className="demo-effect-copy">
              <span id={labelId} className="demo-effect-label">
                {item.label}
              </span>
              <span id={descId} className="demo-effect-desc">
                {description}
              </span>
            </span>
            <span className="demo-switch">
              <input
                className="demo-switch-input"
                type="checkbox"
                role="switch"
                aria-checked={item.checked}
                aria-labelledby={labelId}
                aria-describedby={descId}
                checked={item.checked}
                disabled={item.disabled}
                onChange={(event) => item.onChange(event.target.checked)}
              />
              <span className="demo-switch-track" aria-hidden="true">
                <span className="demo-switch-thumb" />
              </span>
              <span className="demo-switch-state" aria-hidden="true">
                {item.checked ? "开" : "关"}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/**
 * 工作台演示页的“效果配置”入口：桌面锚定气泡、窄屏底部弹层；
 * 四项表格效果以语义化开关展示，禁用项保留当前值并说明原因。
 */
export function EffectConfig({
  open,
  onOpenChange,
  items,
  narrow,
  triggerRef,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly DemoEffectItem[];
  narrow: boolean;
  triggerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const panelId = useId();
  const titleId = useId();
  const baseId = useId();
  const internalTriggerRef = useRef<HTMLButtonElement>(null);
  const activeTriggerRef = triggerRef ?? internalTriggerRef;
  const [sheetMounted, setSheetMounted] = useState(false);
  const openRef = useRef(open);
  openRef.current = open;
  const previousSheetRef = useRef(narrow);
  const breakpointFocusPendingRef = useRef(false);
  const breakpointClosingRef = useRef(false);
  const layoutMatches = previousSheetRef.current === narrow && !breakpointClosingRef.current;
  const renderSheet = layoutMatches && narrow && (open || sheetMounted);
  const closingSheet = renderSheet && !open;
  const renderPopover = layoutMatches && !narrow && open;

  useEffect(() => {
    if (!narrow) {
      setSheetMounted(false);
    } else if (open && !breakpointClosingRef.current) {
      setSheetMounted(true);
    }
  }, [narrow, open]);

  useEffect(() => {
    if (previousSheetRef.current === narrow) return;
    previousSheetRef.current = narrow;
    if (!openRef.current) return;
    breakpointFocusPendingRef.current = true;
    breakpointClosingRef.current = true;
    onOpenChange(false);
  }, [narrow, onOpenChange]);

  useEffect(() => {
    if (open || !breakpointFocusPendingRef.current) return;
    breakpointFocusPendingRef.current = false;
    breakpointClosingRef.current = false;
    setSheetMounted(false);
    const trigger = activeTriggerRef.current;
    if (!trigger?.isConnected) return;
    trigger.focus({ preventScroll: true });
    const frame = window.requestAnimationFrame(() => {
      if (trigger.isConnected) trigger.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeTriggerRef, open]);

  useEffect(() => {
    if (!renderPopover) return;
    const panel = document.getElementById(panelId);
    if (!panel) return;
    const firstSwitch = panel.querySelector<HTMLElement>(
      '[role="switch"]:not(:disabled)',
    );
    (firstSwitch ?? panel).focus({ preventScroll: true });
  }, [panelId, renderPopover]);

  function restoreTriggerFocus() {
    window.requestAnimationFrame(() => {
      const trigger = activeTriggerRef.current;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    });
  }

  function dismissPopover(reason: PopoverDismissReason) {
    onOpenChange(false);
    if (reason === "escape") restoreTriggerFocus();
  }

  function handleSheetExited() {
    if (openRef.current) return;
    setSheetMounted(false);
  }

  const trigger = (
    <button
      ref={activeTriggerRef}
      className="btn btn-secondary btn-sm demo-effect-trigger"
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={open ? panelId : undefined}
      title="配置表格展示效果"
      onClick={() => onOpenChange(!open)}
    >
      <Icon name="sliders" size={15} />
      <span>效果配置</span>
      <Icon name="chevronDown" size={14} className="demo-effect-trigger-chevron" />
    </button>
  );

  const sheet = renderSheet ? (
    <FilterBottomSheet
      id={panelId}
      title="效果配置"
      closeLabel="关闭效果配置"
      className="toolbar-sheet demo-effect-sheet"
      closing={closingSheet}
      onClose={() => {
        if (!closingSheet) onOpenChange(false);
      }}
      onExited={handleSheetExited}
    >
      <p className="demo-effect-sheet-note">
        只影响当前演示页的展示效果，不改动数据与筛选。
      </p>
      <EffectSwitchList baseId={baseId} items={items} />
    </FilterBottomSheet>
  ) : null;

  const popover = renderPopover ? (
    <AnchoredPopover
      id={panelId}
      anchorRef={activeTriggerRef}
      maxWidth={360}
      widthMode="content"
      minWidth={300}
      className="demo-effect-panel"
      label="效果配置"
      labelledBy={titleId}
      portal
      onDismiss={dismissPopover}
    >
      <div className="demo-effect-head">
        <div className="demo-effect-heading">
          <h2 id={titleId} className="demo-effect-title">
            <Icon name="sliders" size={15} />
            效果配置
          </h2>
          <p className="demo-effect-subtitle">
            只影响当前演示页的展示效果，不改动数据与筛选。
          </p>
        </div>
        <button
          className="icon-btn icon-btn-sm demo-effect-close"
          type="button"
          aria-label="关闭效果配置"
          title="关闭效果配置"
          onClick={() => {
            onOpenChange(false);
            restoreTriggerFocus();
          }}
        >
          <Icon name="x" size={16} />
        </button>
      </div>
      <div className="demo-effect-panel-body">
        <EffectSwitchList baseId={baseId} items={items} />
      </div>
    </AnchoredPopover>
  ) : null;

  return (
    <div className="demo-effect-config">
      {trigger}
      {sheet}
      {popover}
    </div>
  );
}
