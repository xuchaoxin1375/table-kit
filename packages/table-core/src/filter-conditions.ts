import {
  type FilterCondition,
  type FilterConditionFieldConfig,
  type FilterConditionMatch,
  type FilterConditionOperator,
  type FilterConditionSpec,
  type FilterConditionState,
  normalizeFilterConditionState,
} from "./filter-condition-model.js";

export interface FilterConditionDraftRow<
  Field extends string = string,
  Operator extends string = FilterConditionOperator,
> extends FilterCondition<Field, Operator> {
  /** 仅用于草稿行 key 与焦点定位，不进入 URL/API。 */
  id: number;
}

export interface FilterConditionDraft<
  Field extends string = string,
  Operator extends string = FilterConditionOperator,
> {
  match: FilterConditionMatch;
  conditions: FilterConditionDraftRow<Field, Operator>[];
}

let nextDraftRowId = 0;

function newDraftRowId(): number {
  nextDraftRowId += 1;
  return nextDraftRowId;
}

export function blankFilterConditionRow<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  field: Field,
  fieldMap: Readonly<Record<Field, FilterConditionFieldConfig<Field, Operator>>>,
  fallbackField: Field,
): FilterConditionDraftRow<Field, Operator> {
  const safeField = fieldMap[field] ? field : fallbackField;
  const config = fieldMap[safeField];
  return {
    id: newDraftRowId(),
    field: safeField,
    operator: config.defaultOperator,
    value: "",
  };
}

/** 打开面板时从生效条件深拷贝草稿；无生效条件时保留一行默认空白行。 */
export function createFilterConditionDraft<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  applied: FilterConditionState<Field, Operator>,
  spec: FilterConditionSpec<Field, Operator>,
): FilterConditionDraft<Field, Operator> {
  const normalized = normalizeFilterConditionState(applied, spec);
  const fallbackField = spec.fields[0]?.field;
  if (!fallbackField) throw new Error("Filter condition spec requires at least one field.");
  if (normalized.conditions.length === 0) {
    return {
      match: "all",
      conditions: [blankFilterConditionRow(fallbackField, spec.fieldMap, fallbackField)],
    };
  }
  return {
    match: normalized.match,
    conditions: normalized.conditions.map((condition) => ({
      ...condition,
      id: newDraftRowId(),
    })),
  };
}

export function changeFilterConditionRowField<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  row: FilterConditionDraftRow<Field, Operator>,
  field: Field,
  fieldMap: Readonly<Record<Field, FilterConditionFieldConfig<Field, Operator>>>,
  fallbackField: Field,
): FilterConditionDraftRow<Field, Operator> {
  const safeField = fieldMap[field] ? field : fallbackField;
  const config = fieldMap[safeField];
  return {
    ...row,
    field: safeField,
    operator: config.defaultOperator,
    value: "",
  };
}

export function draftToFilterConditionState<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  draft: FilterConditionDraft<Field, Operator>,
  spec: FilterConditionSpec<Field, Operator>,
): FilterConditionState<Field, Operator> {
  return normalizeFilterConditionState(
    {
      match: draft.match,
      conditions: draft.conditions.map(({ field, operator, value }) => ({
        field,
        operator,
        value,
      })),
    },
    spec,
  );
}

export function removeFilterConditionAt<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  state: FilterConditionState<Field, Operator>,
  index: number,
  spec: FilterConditionSpec<Field, Operator>,
): FilterConditionState<Field, Operator> {
  return normalizeFilterConditionState(
    {
      match: state.match,
      conditions: state.conditions.filter((_, conditionIndex) => conditionIndex !== index),
    },
    spec,
  );
}

export function filterConditionStateTouchesField<
  Field extends string,
  Operator extends string = FilterConditionOperator,
>(
  state: FilterConditionState<Field, Operator>,
  field: Field,
  spec: FilterConditionSpec<Field, Operator>,
): boolean {
  return normalizeFilterConditionState(state, spec).conditions.some(
    (condition) => condition.field === field,
  );
}

export { newDraftRowId as nextFilterConditionDraftRowId };
