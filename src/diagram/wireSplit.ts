import type { Edge } from '@xyflow/react';

import type { EdgeDataType, XYPoint, edgePoint } from '../types';

// Connecting a wire to the middle of an existing wire: the existing wire is divided at a solder joint and a third
// wire leads to the joint. The input wire is not changed.

export type WireHit = {
  pType: 'edge' | 'corner';
  x: number;
  y: number;
  segmentNumber: number;
};

export type WireEnd = {
  nodeId: string;
  handleId: string;
};

const dataOf = (edge: Edge) => edge.data as EdgeDataType;

/**
 * Divides `edge` at the hit point: `first` keeps the id and now ends at the joint, `continuation` leads from the
 * joint to the old target.
 */
export const splitWireAtPoint = (
  edge: Edge,
  hit: WireHit,
  joint: WireEnd,
  continuationId: string,
  continuationZIndex: number,
): {first: Edge; continuation: Edge} => {
  const points = dataOf(edge).edgePoints ?? [];
  const point = {x: hit.x, y: hit.y};
  // A hit corner point is replaced by the joint.
  const continuationStart = hit.pType === 'edge' ? hit.segmentNumber : hit.segmentNumber + 1;

  return {
    first: {
      ...edge,
      target: joint.nodeId,
      targetHandle: joint.handleId,
      data: {...dataOf(edge), edgePoints: points.slice(0, Math.max(0, hit.segmentNumber)), endXY: point},
    },
    continuation: {
      ...edge,
      id: continuationId,
      zIndex: continuationZIndex,
      source: joint.nodeId,
      sourceHandle: joint.handleId,
      data: {...dataOf(edge), edgePoints: points.slice(continuationStart), startXY: point},
    },
  };
};

/** The new wire from a pin to the joint; it takes over the properties of the divided wire (`first`). */
export const createBranchWire = (
  first: Edge,
  branch: {
    id: string;
    zIndex: number;
    from: WireEnd;
    startXY: XYPoint;
    endXY: XYPoint;
    edgePoints: edgePoint[];
  },
): Edge => ({
  ...first,
  id: branch.id,
  zIndex: branch.zIndex,
  source: branch.from.nodeId,
  sourceHandle: branch.from.handleId,
  data: {
    ...dataOf(first),
    startXY: branch.startXY,
    endXY: branch.endXY,
    edgePoints: branch.edgePoints,
  },
});
