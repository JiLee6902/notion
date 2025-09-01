import { ValueLabelResponse } from '../utils';

export function mapValueLabelsToEnumValues<T extends string>(
  list?: Array<ValueLabelResponse<string, T>>,
): T[] | undefined {
  if (!Array.isArray(list)) return [];
  const vals = list.map((i) => (i?.value ?? i?.label) as T).filter(Boolean);
  return vals.length ? vals : [];
}

export function mapValueLabelsToLabels(
  list?: Array<ValueLabelResponse>,
): string[] | undefined {
  if (!Array.isArray(list)) return [];
  const labels = list
    .map((i) => i?.label)
    .filter((s): s is string => typeof s === 'string' && s.length > 0);
  return labels.length ? labels : [];
}
