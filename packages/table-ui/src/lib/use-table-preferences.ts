import { useEffect, useMemo, useState } from "react";
import {
  type BaseColumnConfig,
  clampColumnWidth,
  defaultPrefs,
  loadTablePrefs,
  type TablePrefsController,
  type TablePrefsOptions,
  type TablePrefsState,
} from "@table-kit/core";

function clampWidth<C extends BaseColumnConfig<string>, O extends string>(
  options: TablePrefsOptions<C, O>,
  key: string,
  value: number,
): number {
  const column = options.columns.find((item) => item.key === key);
  return column ? clampColumnWidth(column, value) : value;
}

export function useTablePreferences<
  C extends BaseColumnConfig<string>,
  O extends string,
>(options: TablePrefsOptions<C, O>): TablePrefsController<C, O> {
  const { storageKey, columns } = options;
  const [state, setState] = useState(() => ({
    storageKey,
    prefs: loadTablePrefs(options),
  }));

  // 同一表格按作用域切换列集合与存储键时，同步加载对应偏好。
  let active = state;
  if (state.storageKey !== storageKey) {
    active = { storageKey, prefs: loadTablePrefs(options) };
    setState(active);
  }

  useEffect(() => {
    try {
      localStorage.setItem(state.storageKey, JSON.stringify(state.prefs));
    } catch {
      /* Storage can be unavailable in private or restricted contexts. */
    }
  }, [state]);

  const prefs = active.prefs;
  const defaults = useMemo(
    () => defaultPrefs(options),
    [columns, options.optionalColumns, options.defaultVisible],
  );

  const visibleColumns = useMemo(() => {
    const byKey = new Map(columns.map((column) => [column.key, column]));
    const ordered: C[] = [];
    const seen = new Set<string>();
    for (const key of prefs.columnOrder) {
      const column = byKey.get(key);
      if (!column || seen.has(key)) continue;
      ordered.push(column);
      seen.add(key);
    }
    for (const column of columns) {
      if (!seen.has(column.key)) ordered.push(column);
    }
    return ordered.filter(
      (column) =>
        (column.required ?? !options.optionalColumns.includes(column.key as unknown as O)) ||
        prefs.columns[column.key as unknown as O],
    );
  }, [columns, options, prefs]);

  function update(
    updater: (current: TablePrefsState<C["key"], O>) => TablePrefsState<C["key"], O>,
  ) {
    setState((current) => {
      const next = updater(current.prefs);
      return next === current.prefs ? current : { ...current, prefs: next };
    });
  }

  return {
    prefs,
    defaults,
    visibleColumns,
    setWidth(key, value) {
      update((current) => {
        const next = clampWidth(options, key, value);
        if (current.widths[key] === next) return current;
        return { ...current, widths: { ...current.widths, [key]: next } };
      });
    },
    setVisible(key, visible) {
      update((current) => ({
        ...current,
        columns: { ...current.columns, [key]: visible },
      }));
    },
    moveColumn(key, direction) {
      update((current) => {
        const index = current.columnOrder.indexOf(key);
        const nextIndex = index + direction;
        if (index < 0 || nextIndex < 0 || nextIndex >= current.columnOrder.length) {
          return current;
        }
        const next = [...current.columnOrder];
        const currentKey = next[index];
        const targetKey = next[nextIndex];
        if (currentKey === undefined || targetKey === undefined) return current;
        next[index] = targetKey;
        next[nextIndex] = currentKey;
        return { ...current, columnOrder: next };
      });
    },
    moveColumnTo(key, targetKey, edge) {
      update((current) => {
        if (key === targetKey) return current;
        const next = current.columnOrder.filter((item) => item !== key);
        const targetIndex = next.indexOf(targetKey);
        if (targetIndex < 0) return current;
        next.splice(edge === "before" ? targetIndex : targetIndex + 1, 0, key);
        const unchanged =
          next.length === current.columnOrder.length &&
          next.every((item, index) => item === current.columnOrder[index]);
        return unchanged ? current : { ...current, columnOrder: next };
      });
    },
    resetColumns() {
      update((current) => ({
        ...current,
        columns: defaultPrefs(options).columns,
      }));
    },
    resetWidths() {
      update((current) => ({ ...current, widths: defaultPrefs(options).widths }));
    },
    resetOrder() {
      update((current) => ({ ...current, columnOrder: defaultPrefs(options).columnOrder }));
    },
    reset() {
      update(() => defaultPrefs(options));
    },
  };
}
