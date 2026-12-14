import type { Edge, Node } from '@xyflow/react';

import type { DiagramCheckSettings } from '../check/checkSettingsStore';

// "Changed since saving?" (WR7, review I-04). Elements of the diagram are never modified (diagramStore), so
// the saved state is kept as references and an element with the same object is unchanged without looking
// further. Where an object was replaced, its saved values are compared: a value set back (or a list built
// again with equal entries) does not count as a change.

export type SavedDiagram = {
  nodes: Node[];
  edges: Edge[];
  checkSettings: DiagramCheckSettings;
};

// Equal as saved in a file: references first, then entry by entry; a missing and an undefined entry are equal.
const isSameValue = (a: unknown, b: unknown): boolean => {
  // -0 is saved as 0.
  if (a === b || Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;

  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length
      && a.every((entry, index) => isSameValue(entry, b[index]));
  }

  return isSameRecord(a, b);
};

const isSameRecord = (a: object, b: object, ignored?: ReadonlySet<string>): boolean => {
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const isSameEntry = (key: string) => ignored?.has(key) || isSameValue(left[key], right[key]);

  return Object.keys(left).every(isSameEntry)
    && Object.keys(right).every((key) => key in left || isSameEntry(key));
};

// startXY/endXY are derived from the components (WR6), so they do not count as a change.
const DERIVED_WIRE_DATA: ReadonlySet<string> = new Set(['startXY', 'endXY']);

// Only these count: selection, measurements and stacking order are view state.
const isSameNode = (a: Node, b: Node) => (
  a.type === b.type && isSameValue(a.position, b.position) && isSameValue(a.data, b.data)
);

const isSameEdge = (a: Edge, b: Edge) => (
  a.type === b.type
  && a.source === b.source
  && a.sourceHandle === b.sourceHandle
  && a.target === b.target
  && a.targetHandle === b.targetHandle
  && (a.data === b.data || isSameRecord(a.data ?? {}, b.data ?? {}, DERIVED_WIRE_DATA))
);

// The same elements by id, in any order.
const isSameElements = <T extends { id: string }>(
  saved: T[],
  current: T[],
  isSame: (a: T, b: T) => boolean,
) => {
  if (saved === current) return true;
  if (saved.length !== current.length) return false;

  const savedById = new Map(saved.map((element) => [element.id, element]));
  return current.every((element) => {
    const before = savedById.get(element.id);
    return before !== undefined && (before === element || isSame(before, element));
  });
};

export const isSameDiagram = (saved: SavedDiagram, current: SavedDiagram) => (
  isSameElements(saved.nodes, current.nodes, isSameNode)
  && isSameElements(saved.edges, current.edges, isSameEdge)
  && isSameValue(saved.checkSettings, current.checkSettings)
);
