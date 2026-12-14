// Value of a property over several wires (toolbar of a selected wire network).
import type { Edge } from '@xyflow/react';

import type { EdgeDataType } from '../types.ts';

type AggregatedWireValue<T> =
  | {kind: 'empty'}
  | {kind: 'mixed'}
  | {kind: 'single'; value: T};

export const aggregateWireValue = <T,>(
  edges: Edge<EdgeDataType>[],
  getValue: (edge: Edge<EdgeDataType>) => T | null | undefined,
): AggregatedWireValue<T> => {
  const rawValues = edges.map(getValue);
  const values = rawValues.filter((value): value is T => value !== null && value !== undefined);
  const hasMissingValue = rawValues.length !== values.length;

  if(values.length === 0) return {kind: 'empty'};
  if(hasMissingValue) return {kind: 'mixed'};

  const first = values[0];
  return values.every((value) => Object.is(value, first))
    ? {kind: 'single', value: first}
    : {kind: 'mixed'};
};

export const aggregatedValueOrUndefined = <T,>(value: AggregatedWireValue<T>) => (
  value.kind === 'single' ? value.value : undefined
);
