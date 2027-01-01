import { clampColumnWidth, defaultColumnWidths } from "./table-geometry.js";

export interface BaseColumnConfig<K extends string = string> {
  key: K;
  label: string;
  width: number;
  min: number;
  max: number;
  required?: boolean;
  sortKey?: string;
}

export interface TablePrefsState<K extends string, O extends string> {
  columns: Record<O, boolean>;
  columnOrder: K[];
  widths: Record<K, number>;
}

export interface TablePrefsController<
  C extends BaseColumnConfig<string> = BaseColumnConfig<string>,
  O extends string = string,
> {
  prefs: TablePrefsState<C["key"], O>;
  defaults: TablePrefsState<C["key"], O>;
  visibleColumns: C[];
  setWidth(key: C["key"], value: number): void;
  setVisible(key: O, visible: boolean): void;
  moveColumn(key: C["key"], direction: -1 | 1): void;
  moveColumnTo(key: C["key"], targetKey: C["key"], edge: "before" | "after"): void;
  resetColumns(): void;
  resetWidths(): void;
  resetOrder(): void;
  reset(): void;
}

export interface TablePrefsOptions<
  C extends BaseColumnConfig<string> = BaseColumnConfig<string>,
  O extends string = string,
> {
  storageKey: string;
  columns: readonly C[];
  optionalColumns: readonly O[];
  defaultVisible?: Partial<Record<O, boolean>>;
  /** 兼容旧版只保存可选列顺序的偏好结构。 */
  migrateLegacyOptionalOrder?: boolean;
  /** 兼容旧版只保存 { 列 key: 宽度 } 的平铺列宽结构。 */
  migrateFlatWidths?: boolean;
}

function isRequired<C extends BaseColumnConfig<string>, O extends string>(
  column: C,
  options: TablePrefsOptions<C, O>,
): boolean {
  return column.required ?? !options.optionalColumns.includes(column.key as unknown as O);
}

export function defaultPrefs<C extends BaseColumnConfig<string>, O extends string>(
  options: TablePrefsOptions<C, O>,
): TablePrefsState<C["key"], O> {
  const columns = {} as Record<O, boolean>;
  for (const key of options.optionalColumns) {
    columns[key] = options.defaultVisible?.[key] ?? true;
  }
  return {
    columns,
    columnOrder: options.columns.map((column) => column.key),
    widths: defaultColumnWidths(options.columns) as Record<C["key"], number>,
  };
}

function dedupeKeys<K extends string>(keys: K[]): K[] {
  const seen = new Set<K>();
  const result: K[] = [];
  for (const key of keys) {
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(key);
  }
  return result;
}

function loadColumnOrder<C extends BaseColumnConfig<string>, O extends string>(
  options: TablePrefsOptions<C, O>,
  parsed: { columnOrder?: unknown[]; optionalOrder?: unknown[] },
): C["key"][] {
  const defaults = options.columns.map((column) => column.key);
  const validKeys = new Set(defaults);
  if (Array.isArray(parsed.columnOrder)) {
    const stored = dedupeKeys(
      parsed.columnOrder.filter(
        (key): key is C["key"] => typeof key === "string" && validKeys.has(key as C["key"]),
      ),
    );
    return [...stored, ...defaults.filter((key) => !stored.includes(key))];
  }
  if (options.migrateLegacyOptionalOrder !== false && Array.isArray(parsed.optionalOrder)) {
    const required = options.columns
      .filter((column) => isRequired(column, options))
      .map((column) => column.key);
    const validOptional = dedupeKeys(
      parsed.optionalOrder.filter(
        (key): key is C["key"] =>
          typeof key === "string" && options.optionalColumns.includes(key as unknown as O),
      ),
    );
    const missingOptional = options.optionalColumns
      .map((key) => key as unknown as C["key"])
      .filter((key) => !validOptional.includes(key));
    const migrated = [...required, ...validOptional, ...missingOptional];
    return [...migrated, ...defaults.filter((key) => !migrated.includes(key))];
  }
  return defaults;
}

function clampWidth<C extends BaseColumnConfig<string>, O extends string>(
  options: TablePrefsOptions<C, O>,
  key: string,
  value: number,
): number {
  const column = options.columns.find((item) => item.key === key);
  return column ? clampColumnWidth(column, value) : value;
}

interface ParsedPrefs {
  columns?: Partial<Record<string, boolean>>;
  columnOrder?: unknown[];
  optionalOrder?: unknown[];
  widths?: Record<string, number>;
}

function isFlatWidths(
  value: unknown,
  columns: readonly BaseColumnConfig<string>[],
): value is Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  if (!keys.length) return false;
  const known = new Set(columns.map((column) => column.key));
  return (
    keys.some((key) => known.has(key)) &&
    keys.every((key) => typeof (value as Record<string, unknown>)[key] === "number")
  );
}

export function loadTablePrefs<C extends BaseColumnConfig<string>, O extends string>(
  options: TablePrefsOptions<C, O>,
): TablePrefsState<C["key"], O> {
  const fallback = defaultPrefs(options);
  try {
    const raw = localStorage.getItem(options.storageKey);
    if (!raw) return fallback;
    const parsedValue: unknown = JSON.parse(raw);
    if (!parsedValue || typeof parsedValue !== "object" || Array.isArray(parsedValue)) {
      return fallback;
    }
    const parsed: ParsedPrefs =
      options.migrateFlatWidths !== false && isFlatWidths(parsedValue, options.columns)
        ? { widths: parsedValue }
        : (parsedValue as ParsedPrefs);
    if (parsed.columns) {
      for (const key of options.optionalColumns) {
        const visible = parsed.columns[key];
        if (typeof visible === "boolean") fallback.columns[key] = visible;
      }
    }
    fallback.columnOrder = loadColumnOrder(options, parsed);
    if (parsed.widths) {
      const widths = fallback.widths as Record<string, number>;
      for (const column of options.columns) {
        const value = parsed.widths[column.key];
        if (typeof value === "number" && Number.isFinite(value)) {
          widths[column.key] = clampWidth(options, column.key, value);
        }
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}
