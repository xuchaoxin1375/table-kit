export interface PageSizeRange {
  min: number;
  max?: number;
}

/** 规范化自定义每页条数范围：下限至少为 1；上限无效或小于下限时忽略。 */
export function resolvePageSizeRange(min?: number, max?: number): PageSizeRange {
  const normalizedMin =
    typeof min === "number" && Number.isFinite(min) ? Math.max(1, Math.floor(min)) : 1;
  const normalizedMax =
    typeof max === "number" && Number.isFinite(max) ? Math.floor(max) : undefined;
  return normalizedMax !== undefined && normalizedMax >= normalizedMin
    ? { min: normalizedMin, max: normalizedMax }
    : { min: normalizedMin };
}

/** 收集每页条数下拉选项：保留宿主顺序并去重，当前值不在预置中时追加为自定义项。 */
export function collectPageSizeChoices(options: readonly number[], current: number): number[] {
  const choices: number[] = [];
  const append = (value: number) => {
    if (!Number.isFinite(value) || value <= 0) return;
    const normalized = Math.floor(value);
    if (!choices.includes(normalized)) choices.push(normalized);
  };
  for (const option of options) append(option);
  append(current);
  return choices;
}

/** 解析自定义每页条数；仅接受范围内正整数，非法时返回 null。 */
export function parseCustomPageSize(raw: string, range: PageSizeRange): number | null {
  const text = raw.trim();
  if (!/^\d+$/.test(text)) return null;
  const value = Number(text);
  if (!Number.isSafeInteger(value) || value < range.min) return null;
  if (range.max !== undefined && value > range.max) return null;
  return value;
}

/** 生成自定义每页条数的内联校验提示。 */
export function getCustomPageSizeError(range: PageSizeRange): string {
  if (range.max !== undefined) {
    return `请输入 ${range.min}–${range.max} 之间的整数条数。`;
  }
  if (range.min > 1) return `请输入不少于 ${range.min} 的整数条数。`;
  return "请输入大于等于 1 的整数条数。";
}
