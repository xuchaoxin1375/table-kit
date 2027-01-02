import type { ReactNode } from "react";

export interface SelectionRevealProps {
  /** page 对应表头全选复选框，row 对应行复选框。 */
  kind?: "row" | "page";
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
  children: ReactNode;
  className?: string;
}

/**
 * 按需选择列的首列内联复选框壳：
 * 不占用表格列宽；非批量态下复选框在行/表头悬停、键盘聚焦或选中时显示，
 * 同时仅将当前行（或表头）的第一列内容局部右移让出复选框位置。
 */
export function SelectionReveal({
  kind = "row",
  checked,
  indeterminate = false,
  disabled,
  label,
  onChange,
  children,
  className,
}: SelectionRevealProps) {
  const inputClassName =
    kind === "page" ? "page-check selection-reveal-check" : "row-check selection-reveal-check";
  return (
    <div className={className ? `selection-reveal ${className}` : "selection-reveal"}>
      <input
        className={inputClassName}
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        ref={(element) => {
          if (element) element.indeterminate = indeterminate;
        }}
        onChange={onChange}
      />
      <div className="selection-reveal-content">{children}</div>
    </div>
  );
}
