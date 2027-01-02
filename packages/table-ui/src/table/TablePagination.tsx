import {
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Icon } from "../ui/Icon.js";
import { buildPaginationItems, clampPage } from "table-kit-core";
import { AnchoredPopover } from "../overlays/AnchoredPopover.js";
import { FilterBottomSheet } from "../overlays/FilterBottomSheet.js";
import {
  collectPageSizeChoices,
  getCustomPageSizeError,
  parseCustomPageSize,
  resolvePageSizeRange,
} from "./page-size.js";
import { TableFooterContext } from "./table-footer-context.js";

function formatPageSizeLabel(size: number, isPreset: boolean): string {
  return `${size} 条 / 页${isPreset ? "" : "（自定义）"}`;
}

export function TablePagination({
  page,
  totalPages,
  onPageChange,
  label = "分页",
  disabled = false,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
  disabled?: boolean;
}) {
  const safeTotal = Math.max(1, Math.floor(totalPages) || 1);
  const safePage = clampPage(page, safeTotal);
  const items = buildPaginationItems(safePage, safeTotal);
  const [jumpValue, setJumpValue] = useState(String(safePage));
  const [sheetJumpError, setSheetJumpError] = useState("");
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const [sizeMenuWidth, setSizeMenuWidth] = useState(320);
  const [customSizeOpen, setCustomSizeOpen] = useState(false);
  const [customSizeValue, setCustomSizeValue] = useState("");
  const [customSizeError, setCustomSizeError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const sheetInputRef = useRef<HTMLInputElement>(null);
  const customSizeInputRef = useRef<HTMLInputElement>(null);
  const sizeTriggerRef = useRef<HTMLButtonElement>(null);
  const sheetOpenRef = useRef(sheetOpen);
  sheetOpenRef.current = sheetOpen;
  const inputId = useId();
  const sheetId = useId();
  const sheetInputId = useId();
  const sheetErrorId = useId();
  const sizeLabelId = useId();
  const sizeValueId = useId();
  const sizeMenuId = useId();
  const customSizeErrorId = useId();
  const footerContext = useContext(TableFooterContext);
  const pageSize = footerContext?.pageSize;
  const summary = footerContext?.summary;
  const hasPageSizeOptions = Boolean(pageSize && pageSize.options.length > 0);
  const allowCustomSize = Boolean(
    hasPageSizeOptions && pageSize && (pageSize.allowCustom ?? true),
  );
  const sizeChoices = pageSize ? collectPageSizeChoices(pageSize.options, pageSize.value) : [];
  const currentSizeIsPreset = pageSize ? pageSize.options.includes(pageSize.value) : true;
  const currentSizeLabel = pageSize ? formatPageSizeLabel(pageSize.value, currentSizeIsPreset) : "";
  const customSizeRange = pageSize ? resolvePageSizeRange(pageSize.min, pageSize.max) : { min: 1 };
  const customRangeLabel =
    customSizeRange.max !== undefined
      ? `${customSizeRange.min}–${customSizeRange.max}`
      : `不少于 ${customSizeRange.min}`;
  const canOpenSheet = safeTotal > 1 || hasPageSizeOptions;
  const renderSheet = sheetOpen || sheetMounted;
  const closingSheet = renderSheet && !sheetOpen;
  const sheetActionLabel = hasPageSizeOptions
    ? safeTotal > 1
      ? "打开页码跳转与每页条数"
      : "打开每页条数设置"
    : "打开页码跳转";
  const sheetTitle =
    hasPageSizeOptions && safeTotal > 1
      ? "页码与每页条数"
      : hasPageSizeOptions
        ? "每页条数"
        : "跳转页码";

  useEffect(() => {
    setJumpValue(String(safePage));
  }, [safePage]);

  useEffect(() => {
    if (disabled) {
      setSizeMenuOpen(false);
      setSheetOpen(false);
    }
  }, [disabled]);

  function goTo(target: number) {
    if (disabled) return;
    const next = clampPage(target, safeTotal);
    if (next !== safePage) onPageChange(next);
  }

  function handleJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = jumpValue.trim();
    if (!/^\d+$/.test(raw)) {
      setJumpValue(String(safePage));
      return;
    }
    const target = clampPage(Number(raw), safeTotal);
    setJumpValue(String(target));
    if (target !== safePage) onPageChange(target);
  }

  function handleSheetJump(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const raw = jumpValue.trim();
    const numeric = Number(raw);
    if (!/^\d+$/.test(raw) || numeric < 1 || numeric > safeTotal) {
      setSheetJumpError(`请输入 1–${safeTotal} 之间的页码。`);
      return;
    }
    setSheetJumpError("");
    setJumpValue(String(numeric));
    if (numeric !== safePage) onPageChange(numeric);
    setSheetOpen(false);
  }

  function openSheet() {
    if (disabled || !canOpenSheet) return;
    setJumpValue(String(safePage));
    setSheetJumpError("");
    setSizeMenuOpen(false);
    if (pageSize) {
      setCustomSizeOpen(false);
      setCustomSizeValue(String(pageSize.value));
      setCustomSizeError("");
    }
    setSheetOpen(true);
    setSheetMounted(true);
  }

  function handleSheetExited() {
    if (!sheetOpenRef.current) setSheetMounted(false);
  }

  useEffect(() => {
    if (!sheetOpen || !customSizeOpen) return;
    const input = customSizeInputRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    input.select();
  }, [customSizeOpen, sheetOpen]);

  useEffect(() => {
    if (!sizeMenuOpen) return;
    const trigger = sizeTriggerRef.current;
    if (!trigger) return;
    const syncWidth = () => {
      const width = Math.floor(trigger.getBoundingClientRect().width);
      if (width > 0) setSizeMenuWidth(width);
    };
    syncWidth();
    const observer = new ResizeObserver(syncWidth);
    observer.observe(trigger);
    return () => observer.disconnect();
  }, [sizeMenuOpen]);

  useEffect(() => {
    if (!sizeMenuOpen) return;
    const menu = document.getElementById(sizeMenuId);
    if (!menu) return;
    const selected = menu.querySelector<HTMLButtonElement>(
      '[role="menuitemradio"][aria-checked="true"]:not(:disabled)',
    );
    const first = menu.querySelector<HTMLButtonElement>('[role="menuitemradio"]:not(:disabled)');
    const target = selected ?? first;
    target?.focus({ preventScroll: true });
    const list = menu.querySelector<HTMLElement>(".table-pagination-sheet-size-options");
    if (!selected || !list) return;
    const itemTop = selected.offsetTop;
    const itemBottom = itemTop + selected.offsetHeight;
    if (itemTop < list.scrollTop) {
      list.scrollTop = itemTop;
    } else if (itemBottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = itemBottom - list.clientHeight;
    }
    if (selected.dataset.custom === "true" && list.scrollHeight > list.clientHeight) {
      list.scrollTop = list.scrollHeight - list.clientHeight;
    }
  }, [sizeMenuId, sizeMenuOpen]);

  function applyPageSize(size: number) {
    if (!pageSize || pageSize.disabled || disabled) return;
    setSizeMenuOpen(false);
    if (size !== pageSize.value) pageSize.onChange(size);
    setSheetOpen(false);
  }

  function openSizeMenu() {
    if (!pageSize || pageSize.disabled || disabled) return;
    const width = sizeTriggerRef.current?.getBoundingClientRect().width ?? 0;
    if (width > 0) setSizeMenuWidth(Math.floor(width));
    setSizeMenuOpen(true);
  }

  function toggleSizeMenu() {
    if (sizeMenuOpen) {
      setSizeMenuOpen(false);
      return;
    }
    openSizeMenu();
  }

  function chooseCustomSize() {
    if (!pageSize || pageSize.disabled || disabled) return;
    setSizeMenuOpen(false);
    setCustomSizeOpen(true);
    setCustomSizeValue(String(pageSize.value));
    setCustomSizeError("");
  }

  function handleSizeMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setSizeMenuOpen(false);
      sizeTriggerRef.current?.focus();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      setSizeMenuOpen(false);
      sizeTriggerRef.current?.focus();
      return;
    }
    if (
      event.key !== "ArrowDown" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    const menuItems = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="menuitemradio"]:not(:disabled)',
      ),
    );
    if (menuItems.length === 0) return;
    event.preventDefault();
    if (event.key === "Home") {
      menuItems[0]?.focus();
      return;
    }
    if (event.key === "End") {
      menuItems[menuItems.length - 1]?.focus();
      return;
    }
    const active = document.activeElement;
    if (!(active instanceof HTMLElement) || !event.currentTarget.contains(active)) {
      menuItems[0]?.focus();
      return;
    }
    const activeRect = active.getBoundingClientRect();
    const activeX = activeRect.left + activeRect.width / 2;
    const activeY = activeRect.top + activeRect.height / 2;
    let best: HTMLButtonElement | null = null;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const item of menuItems) {
      if (item === active) continue;
      const rect = item.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      let primary: number | null = null;
      let secondary = 0;
      if (event.key === "ArrowRight") {
        if (x > activeX + 4 && Math.abs(y - activeY) < activeRect.height / 2) {
          primary = x - activeX;
          secondary = Math.abs(y - activeY);
        }
      } else if (event.key === "ArrowLeft") {
        if (x < activeX - 4 && Math.abs(y - activeY) < activeRect.height / 2) {
          primary = activeX - x;
          secondary = Math.abs(y - activeY);
        }
      } else if (event.key === "ArrowDown") {
        if (rect.top >= activeRect.bottom - 2) {
          primary = rect.top - activeRect.bottom;
          secondary = Math.abs(x - activeX);
        }
      } else if (rect.bottom <= activeRect.top + 2) {
        primary = activeRect.top - rect.bottom;
        secondary = Math.abs(x - activeX);
      }
      if (primary === null) continue;
      const score = primary * 10 + secondary;
      if (score < bestScore) {
        bestScore = score;
        best = item;
      }
    }
    if (best) {
      best.focus();
    } else if (event.key === "ArrowDown") {
      menuItems[0]?.focus();
    } else if (event.key === "ArrowUp") {
      menuItems[menuItems.length - 1]?.focus();
    }
  }

  function handleCustomSizeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pageSize || pageSize.disabled || disabled) return;
    const parsed = parseCustomPageSize(customSizeValue, customSizeRange);
    if (parsed === null) {
      setCustomSizeError(getCustomPageSizeError(customSizeRange));
      customSizeInputRef.current?.focus();
      return;
    }
    setCustomSizeError("");
    applyPageSize(parsed);
  }

  const sizeMenu =
    sizeMenuOpen && hasPageSizeOptions && pageSize ? (
      <AnchoredPopover
        id={sizeMenuId}
        anchorRef={sizeTriggerRef}
        maxWidth={Math.max(sizeMenuWidth, 1)}
        widthMode="fixed"
        className="table-pagination-sheet-size-menu"
        role="menu"
        label="每页条数"
        onDismiss={(reason) => {
          if (!sizeMenuOpen) return;
          setSizeMenuOpen(false);
          if (reason === "escape") sizeTriggerRef.current?.focus();
        }}
        onKeyDown={handleSizeMenuKeyDown}
      >
        <div className="table-pagination-sheet-size-options">
          {sizeChoices.map((size) => {
            const selected = size === pageSize.value;
            const isPreset = pageSize.options.includes(size);
            return (
              <button
                key={size}
                className={
                  isPreset
                    ? "table-pagination-sheet-size-option"
                    : "table-pagination-sheet-size-option table-pagination-sheet-size-option-wide"
                }
                data-custom={isPreset ? undefined : "true"}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                disabled={pageSize.disabled || disabled}
                onClick={() => applyPageSize(size)}
              >
                <span>{formatPageSizeLabel(size, isPreset)}</span>
                {selected ? <Icon name="check" size={16} /> : null}
              </button>
            );
          })}
          {allowCustomSize ? (
            <>
              <div className="table-pagination-sheet-size-separator" role="separator" />
              <button
                className="table-pagination-sheet-size-option table-pagination-sheet-size-option-wide table-pagination-sheet-size-option-custom"
                type="button"
                role="menuitemradio"
                aria-checked="false"
                disabled={pageSize.disabled || disabled}
                onClick={chooseCustomSize}
              >
                <Icon name="pencil" size={14} />
                <span>自定义…</span>
              </button>
            </>
          ) : null}
        </div>
      </AnchoredPopover>
    ) : null;

  const sheet = renderSheet ? (
    <FilterBottomSheet
      id={sheetId}
      title={sheetTitle}
      closeLabel="关闭分页设置"
      className="table-pagination-sheet"
      closing={closingSheet}
      initialFocusRef={sheetInputRef}
      layer={sizeMenu}
      onEscapeRequest={() => {
        if (!sizeMenuOpen) return false;
        setSizeMenuOpen(false);
        sizeTriggerRef.current?.focus();
        return true;
      }}
      onClose={() => {
        if (!closingSheet) {
          setSizeMenuOpen(false);
          setSheetOpen(false);
        }
      }}
      onExited={handleSheetExited}
    >
      <div className="table-pagination-sheet-content">
        {summary ? <p className="table-pagination-sheet-summary">{summary}</p> : null}
        {safeTotal > 1 ? (
          <form className="table-pagination-sheet-section" onSubmit={handleSheetJump}>
            <label className="table-pagination-sheet-label" htmlFor={sheetInputId}>
              跳至页码
            </label>
            <div className="table-pagination-sheet-jump-row">
              <input
                ref={sheetInputRef}
                id={sheetInputId}
                className="page-jump-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-label={`跳转到页码（1–${safeTotal}）`}
                aria-invalid={sheetJumpError ? "true" : "false"}
                aria-describedby={sheetJumpError ? sheetErrorId : undefined}
                value={jumpValue}
                disabled={disabled}
                onChange={(event) => {
                  setJumpValue(event.target.value);
                  if (sheetJumpError) setSheetJumpError("");
                }}
              />
              <span className="pagination-total">/ {safeTotal} 页</span>
              <button className="btn btn-primary" type="submit" disabled={disabled}>
                跳转
              </button>
            </div>
            {sheetJumpError ? (
              <p className="table-pagination-sheet-error" id={sheetErrorId} role="alert">
                {sheetJumpError}
              </p>
            ) : null}
          </form>
        ) : null}
        {hasPageSizeOptions && pageSize ? (
          <div className="table-pagination-sheet-section">
            <span className="table-pagination-sheet-label" id={sizeLabelId}>
              每页显示
            </span>
            <button
              ref={sizeTriggerRef}
              className="table-pagination-sheet-size-trigger"
              type="button"
              aria-haspopup="menu"
              aria-expanded={sizeMenuOpen}
              aria-controls={sizeMenuOpen ? sizeMenuId : undefined}
              aria-labelledby={`${sizeLabelId} ${sizeValueId}`}
              disabled={pageSize.disabled || disabled}
              onClick={toggleSizeMenu}
              onKeyDown={(event) => {
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                event.preventDefault();
                if (!sizeMenuOpen) {
                  openSizeMenu();
                  return;
                }
                const menu = document.getElementById(sizeMenuId);
                const menuItems = menu
                  ? Array.from(
                      menu.querySelectorAll<HTMLButtonElement>(
                        '[role="menuitemradio"]:not(:disabled)',
                      ),
                    )
                  : [];
                if (menuItems.length === 0) return;
                (event.key === "ArrowUp" ? menuItems[menuItems.length - 1] : menuItems[0])?.focus();
              }}
            >
              <span className="table-pagination-sheet-size-value" id={sizeValueId}>
                {currentSizeLabel}
              </span>
              <Icon name={sizeMenuOpen ? "chevronUp" : "chevronDown"} size={14} />
            </button>
            {allowCustomSize && customSizeOpen ? (
              <form
                className="table-pagination-sheet-custom"
                onSubmit={handleCustomSizeSubmit}
                noValidate
              >
                <div className="table-pagination-sheet-custom-row">
                  <input
                    ref={customSizeInputRef}
                    className="page-jump-input table-pagination-sheet-custom-input"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="输入条数"
                    aria-label={`自定义每页条数（${customRangeLabel}）`}
                    aria-invalid={customSizeError ? "true" : "false"}
                    aria-describedby={customSizeError ? customSizeErrorId : undefined}
                    value={customSizeValue}
                    disabled={pageSize.disabled || disabled}
                    onChange={(event) => {
                      setCustomSizeValue(event.target.value);
                      if (customSizeError) setCustomSizeError("");
                    }}
                  />
                  <span className="table-pagination-sheet-unit">条 / 页</span>
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={pageSize.disabled || disabled}
                  >
                    应用
                  </button>
                </div>
                {customSizeError ? (
                  <p className="table-pagination-sheet-error" id={customSizeErrorId} role="alert">
                    {customSizeError}
                  </p>
                ) : null}
              </form>
            ) : null}
          </div>
        ) : null}
      </div>
    </FilterBottomSheet>
  ) : null;

  return (
    <>
      <nav className="pagination pagination-desktop" aria-label={label}>
        <button
          className="page-btn"
          type="button"
          aria-label="上一页"
          disabled={disabled || safePage <= 1}
          onClick={() => goTo(safePage - 1)}
        >
          <Icon name="chevronLeft" size={13} />
        </button>
        {items.map((item) =>
          item.type === "ellipsis" ? (
            <span className="pagination-ellipsis" key={`ellipsis-${item.side}`} aria-hidden="true">
              …
            </span>
          ) : (
            <button
              className="page-btn"
              type="button"
              key={item.page}
              aria-current={item.page === safePage ? "page" : undefined}
              disabled={disabled}
              onClick={() => goTo(item.page)}
            >
              {item.page}
            </button>
          ),
        )}
        <button
          className="page-btn"
          type="button"
          aria-label="下一页"
          disabled={disabled || safePage >= safeTotal}
          onClick={() => goTo(safePage + 1)}
        >
          <Icon name="chevronRight" size={13} />
        </button>
        {safeTotal > 1 ? (
          <form className="pagination-jump" onSubmit={handleJump}>
            <label className="pagination-jump-label" htmlFor={inputId}>
              跳至
            </label>
            <input
              id={inputId}
              className="page-jump-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={`跳转到页码（1–${safeTotal}）`}
              value={jumpValue}
              disabled={disabled}
              onChange={(event) => setJumpValue(event.target.value)}
              onBlur={() => {
                if (!/^\d+$/.test(jumpValue.trim())) setJumpValue(String(safePage));
              }}
            />
            <span className="pagination-total">/ {safeTotal} 页</span>
            <button className="page-btn page-jump-btn" type="submit" disabled={disabled}>
              跳转
            </button>
          </form>
        ) : null}
      </nav>
      <nav className="pagination pagination-compact" aria-label={label}>
        <button
          className="page-btn"
          type="button"
          aria-label="上一页"
          disabled={disabled || safePage <= 1}
          onClick={() => goTo(safePage - 1)}
        >
          <Icon name="chevronLeft" size={16} />
        </button>
        {canOpenSheet ? (
          <button
            className="page-indicator"
            type="button"
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            aria-controls={sheetOpen ? sheetId : undefined}
            aria-label={`第 ${safePage} 页，共 ${safeTotal} 页，${sheetActionLabel}`}
            title={sheetTitle}
            disabled={disabled}
            onClick={openSheet}
          >
            <span>
              {safePage} / {safeTotal}
            </span>
            <Icon name="chevronDown" size={12} />
          </button>
        ) : (
          <span
            className="page-indicator page-indicator-static"
            aria-label={`第 ${safePage} 页，共 ${safeTotal} 页`}
          >
            {safePage} / {safeTotal}
          </span>
        )}
        <button
          className="page-btn"
          type="button"
          aria-label="下一页"
          disabled={disabled || safePage >= safeTotal}
          onClick={() => goTo(safePage + 1)}
        >
          <Icon name="chevronRight" size={16} />
        </button>
      </nav>
      {sheet}
    </>
  );
}
