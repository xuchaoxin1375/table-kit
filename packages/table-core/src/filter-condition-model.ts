export type FilterConditionOperator =
  | "contains"
  | "equals"
  | "startsWith"
  | "endsWith"
  | "is"
  | "isNot"
  | "gt"
  | "gte"
  | "lt"
  | "lte";

export type FilterConditionMatch = "all" | "any";

export interface FilterCondition<
  Field extends string = string,
  Operator extends string = FilterConditionOperator,
> {
  field: Field;
  operator: Operator;
  value: string;
}

export interface FilterConditionState<
  Field extends string = string,
  Operator extends string = FilterConditionOperator,
> {
  match: FilterConditionMatch;
  conditions: FilterCondition<Field, Operator>[];
}

export interface FilterConditionEnumOption {
  value: string;
  label: string;
}

export interface FilterConditionFieldConfig<
  Field extends string = string,
  Operator extends string = FilterConditionOperator,
> {
  field: Field;
  label: string;
  kind: "text" | "enum";
  operators: readonly Operator[];
  defaultOperator: Operator;
  placeholder: string;
  maxLength?: number;
  options: readonly FilterConditionEnumOption[];
}

export interface FilterConditionSpec<
  Field extends string = string,
  Operator extends string = FilterConditionOperator,
> {
  fields: readonly FilterConditionFieldConfig<Field, Operator>[];
  fieldMap: Readonly<Record<Field, FilterConditionFieldConfig<Field, Operator>>>;
  maxConditions: number;
  operatorLabels: Readonly<Record<Operator, string>>;
}

export function normalizeFilterConditionState<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  state: FilterConditionState<Field, Operator>,
  spec: FilterConditionSpec<Field, Operator>,
): FilterConditionState<Field, Operator> {
  const seen = new Set<string>();
  const conditions: FilterCondition<Field, Operator>[] = [];
  for (const row of state.conditions) {
    const config = spec.fieldMap[row.field];
    if (!config) continue;
    const operator = config.operators.includes(row.operator)
      ? row.operator
      : config.defaultOperator;
    const value = row.value.trim();
    if (!value) continue;
    if (config.kind === "enum" && config.options.length > 0) {
      if (!config.options.some((option) => option.value === value)) continue;
    }
    if (config.maxLength !== undefined && value.length > config.maxLength) continue;
    const key = `${row.field}:${operator}:${value}`;
    if (seen.has(key)) continue;
    seen.add(key);
    conditions.push({ field: row.field, operator, value });
    if (conditions.length >= spec.maxConditions) break;
  }
  return {
    match: conditions.length >= 2 ? state.match : "all",
    conditions,
  };
}

export function filterConditionKey<Operator extends string = FilterConditionOperator>(
  condition: FilterCondition<string, Operator>,
): string {
  return `${condition.field}:${condition.operator}:${condition.value}`;
}

export function filterConditionSummary<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  condition: FilterCondition<Field, Operator>,
  spec: FilterConditionSpec<Field, Operator>,
): string {
  const config = spec.fieldMap[condition.field];
  const fieldLabel = config?.label ?? condition.field;
  const operatorLabel = spec.operatorLabels[condition.operator] ?? condition.operator;
  const valueLabel =
    config?.kind === "enum"
      ? (config.options.find((option) => option.value === condition.value)?.label ??
        condition.value)
      : condition.value;
  return `${fieldLabel} ${operatorLabel} ${valueLabel}`;
}

export function matchesFilterCondition<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(rawValue: string, condition: FilterCondition<Field, Operator>): boolean {
  const value = rawValue.trim().toLowerCase();
  const target = condition.value.trim().toLowerCase();
  switch (condition.operator) {
    case "contains":
      return value.includes(target);
    case "equals":
    case "is":
      return value === target;
    case "isNot":
      return value !== target;
    case "startsWith":
      return value.startsWith(target);
    case "endsWith":
      return value.endsWith(target);
    case "gt":
      return Number(rawValue) > Number(condition.value);
    case "gte":
      return Number(rawValue) >= Number(condition.value);
    case "lt":
      return Number(rawValue) < Number(condition.value);
    case "lte":
      return Number(rawValue) <= Number(condition.value);
    default:
      return false;
  }
}

export function matchesFilterConditions<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  values: Record<Field, string>,
  state: FilterConditionState<Field, Operator>,
  spec: FilterConditionSpec<Field, Operator>,
): boolean {
  const normalized = normalizeFilterConditionState(state, spec);
  if (normalized.conditions.length === 0) return true;
  const results = normalized.conditions.map((condition) =>
    matchesFilterCondition(values[condition.field] ?? "", condition),
  );
  return normalized.match === "all" ? results.every(Boolean) : results.some(Boolean);
}
