import type { ReactNode, Ref } from "react";
import { type BaseColumnConfig, tableMinWidth } from "table-kit-core";
import {
  ColumnResizer,
  FillerBodyCell,
  FillerHeaderCell,
  ResizableColgroup,
  TableFooter,
  type TableFooterPageSize,
  TablePagination,
} from "table-kit-ui";

export interface RecipeColumn<K extends string> extends BaseColumnConfig<K> {
  /** 无排序语义的列不要设置 sortable，也不渲染假排序控件。 */
  sortable?: boolean;
}

export interface RecipeRow<K extends string> {
  id: string;
  cells: Record<K, ReactNode>;
}

export interface RecipeTableShellProps<K extends string> {
  columns: readonly RecipeColumn<K>[];
  widths: Record<K, number>;
  rows: readonly RecipeRow<K>[];
  sortKey?: K;
  sortOrder?: "asc" | "desc";
  onSortChange?: (key: K) => void;
  onResize?: (key: K, width: number) => void;
  onAutoFit?: (key: K) => void;
  allowSorting?: boolean;
  allowColumnResize?: boolean;
  leadingWidth?: number;
  trailingWidth?: number;
  leadingHeader?: ReactNode;
  trailingHeader?: ReactNode;
  leadingCell?: (row: RecipeRow<K>) => ReactNode;
  trailingCell?: (row: RecipeRow<K>) => ReactNode;
  rowClassName?: (row: RecipeRow<K>) => string | undefined;
  toolbar?: ReactNode;
  overlay?: ReactNode;
  summary: ReactNode;
  /** 窄屏单行表尾的短摘要；省略时沿用 summary，完整摘要仍显示在分页弹层。 */
  compactSummary?: ReactNode;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize?: TableFooterPageSize;
  scrollbar?: ReactNode;
  footerRef?: Ref<HTMLDivElement>;
  empty?: ReactNode;
}

/**
 * 四档 recipes 共用的表格外壳模板：只处理表格语义、精确列宽与吸底表尾；
 * 数据、排序状态、筛选与动作回调全部由宿主传入。
 */
export function RecipeTableShell<K extends string>({
  columns,
  widths,
  rows,
  sortKey,
  sortOrder,
  onSortChange,
  onResize,
  onAutoFit,
  allowSorting = true,
  allowColumnResize = true,
  leadingWidth,
  trailingWidth,
  leadingHeader,
  trailingHeader,
  leadingCell,
  trailingCell,
  rowClassName,
  toolbar,
  overlay,
  summary,
  compactSummary,
  page,
  totalPages,
  onPageChange,
  pageSize,
  scrollbar,
  footerRef,
  empty,
}: RecipeTableShellProps<K>) {
  return (
    <div className="table-card">
      {toolbar}
      <table className="data-table" style={{ minWidth: tableMinWidth(columns, widths, 0) }}>
        <ResizableColgroup
          columns={columns}
          widths={widths}
          leadingWidth={leadingWidth}
          trailingWidth={trailingWidth}
        />
        <thead>
          <tr>
            {leadingHeader ? <th className="col-check">{leadingHeader}</th> : null}
            {columns.map((column, index) => {
              const activeSort = allowSorting && column.sortable && sortKey === column.key;
              const ariaSort = activeSort
                ? sortOrder === "asc"
                  ? "ascending"
                  : "descending"
                : undefined;
              return (
                <th key={column.key} scope="col" aria-sort={ariaSort}>
                  <span className="th-label" title={column.label}>
                    {column.label}
                  </span>
                  {allowSorting && column.sortable && onSortChange ? (
                    <button
                      className="th-sort"
                      type="button"
                      aria-label={`按${column.label}排序`}
                      onClick={() => onSortChange(column.key)}
                    >
                      {activeSort ? (sortOrder === "asc" ? "↑" : "↓") : "↕"}
                    </button>
                  ) : null}
                  {allowColumnResize && onResize ? (
                    <ColumnResizer
                      label={column.label}
                      width={widths[column.key]}
                      min={column.min}
                      max={column.max}
                      defaultWidth={column.width}
                      isLast={index === columns.length - 1}
                      onAutoFit={onAutoFit ? () => onAutoFit(column.key) : undefined}
                      onChange={(width) => onResize(column.key, width)}
                    />
                  ) : null}
                </th>
              );
            })}
            <FillerHeaderCell />
            {trailingHeader ? <th className="col-actions">{trailingHeader}</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (leadingHeader ? 1 : 0) + (trailingHeader ? 1 : 0) + 1}>
                {empty ?? "暂无数据"}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className={rowClassName?.(row)}>
                {leadingCell ? <td className="col-check">{leadingCell(row)}</td> : null}
                {columns.map((column) => (
                  <td key={column.key}>{row.cells[column.key]}</td>
                ))}
                <FillerBodyCell />
                {trailingCell ? <td className="col-actions">{trailingCell(row)}</td> : null}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {overlay}
      <TableFooter
        footerRef={footerRef}
        summary={summary}
        compactSummary={compactSummary}
        pageSize={pageSize}
        scrollbar={scrollbar}
        pagination={
          <TablePagination
            page={page}
            totalPages={totalPages}
            label="分页"
            onPageChange={onPageChange}
          />
        }
      />
    </div>
  );
}
