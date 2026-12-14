import type { Edge } from '@xyflow/react';

// Ids for new nodes and wires. Wire ids used to be "highest zIndex + 1", which hands out an id again once
// the newest wire is deleted. Existing ids in saved diagrams stay as they are.
export const createElementId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // crypto.randomUUID needs a secure context (https or localhost).
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
};

// Drawing order of a new wire: on top of all existing wires.
export const nextWireZIndex = (edges: Edge[]): number => (
  edges.reduce((max, edge) => Math.max(max, typeof edge.zIndex === 'number' ? edge.zIndex : 0), 0) + 1
);
