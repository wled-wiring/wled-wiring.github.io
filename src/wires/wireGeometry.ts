import { getStraightPath, type Edge, type Node } from '@xyflow/react';

import type { EdgeDataType, XYPoint } from '../types.ts';
import { getRenderedWireEndpoint } from '../utils/utils_functions.ts';

// Geometry of a wire, derived from the diagram data and never stored by rendering (WR6, I-10).
// Endpoints come from the component data of the connected nodes; corner points from the wire data.

export type WireSegment = {
  segmentSourceX: number;
  segmentSourceY: number;
  segmentTargetX: number;
  segmentTargetY: number;
  labelX: number;
  labelY: number;
};

export type WireGeometry = {
  start: XYPoint;
  end: XYPoint;
  // Corner points as drawn: for a wire that is not selected without points on a straight line.
  cornerPoints: XYPoint[];
  segments: WireSegment[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
};

const POINT_LINE_EPSILON = 0.001;

export const arePointsCollinear = (a: XYPoint, b: XYPoint, c: XYPoint) => (
  Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) <= POINT_LINE_EPSILON
);

// Removes corner points that lie on the straight line between their neighbours (the same walk the wire
// used to do while rendering). Returns the given array when nothing is removed.
export const removeCollinearCornerPoints = <T extends XYPoint>(start: XYPoint, points: T[], end: XYPoint): T[] => {
  let result: T[] | undefined;
  const current = () => result ?? points;
  let i = -1;
  while (i < current().length - 1) {
    let deleted = true;
    while (deleted && i < current().length - 1) {
      const list = current();
      const p0 = i === -1 ? start : list[i];
      const p1 = list[i + 1];
      const p2 = i === list.length - 2 ? end : list[i + 2];
      if (arePointsCollinear(p0, p1, p2)) {
        result = [...list.slice(0, i + 1), ...list.slice(i + 2)];
      } else {
        deleted = false;
        i = i + 1;
      }
    }
  }
  return current();
};

const roundedPoint = (point: XYPoint): XYPoint => ({ x: Math.round(point.x), y: Math.round(point.y) });

// The point where a wire meets its pin. Falls back to the stored value (or the node position) when the
// pin is unknown, as for a file with a pin that no longer exists.
export const getWireEndpoint = (
  node: Node | undefined,
  handleId: string | null | undefined,
  stored: XYPoint | undefined,
): XYPoint => (
  getRenderedWireEndpoint(node, handleId)
  ?? (stored ? { x: stored.x, y: stored.y } : roundedPoint(node?.position ?? { x: 0, y: 0 }))
);

export const getWireEndpoints = (edge: Edge, nodesById: ReadonlyMap<string, Node>) => {
  const data = edge.data as EdgeDataType | undefined;
  return {
    start: getWireEndpoint(nodesById.get(edge.source), edge.sourceHandle, data?.startXY),
    end: getWireEndpoint(nodesById.get(edge.target), edge.targetHandle, data?.endXY),
  };
};

export const createWireGeometry = (
  start: XYPoint,
  storedPoints: XYPoint[],
  end: XYPoint,
  selected: boolean,
): WireGeometry => {
  const cornerPoints = selected ? storedPoints : removeCollinearCornerPoints(start, storedPoints, end);
  const points = [start, ...cornerPoints, end];
  const segments: WireSegment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [, labelX, labelY] = getStraightPath({
      sourceX: points[i].x,
      sourceY: points[i].y,
      targetX: points[i + 1].x,
      targetY: points[i + 1].y,
    });
    segments.push({
      segmentSourceX: points[i].x,
      segmentSourceY: points[i].y,
      segmentTargetX: points[i + 1].x,
      segmentTargetY: points[i + 1].y,
      labelX,
      labelY,
    });
  }
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  return {
    start,
    end,
    cornerPoints,
    segments,
    bounds: { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) },
  };
};

type CacheEntry = { sourceNode: Node | undefined; targetNode: Node | undefined; geometry: WireGeometry };
const geometryCache = new WeakMap<Edge, CacheEntry>();

// Geometry of one wire. Cached per edge object; computed again only when the edge or one of its two
// nodes changes (React Flow replaces the objects it changes).
export const getWireGeometry = (edge: Edge, nodesById: ReadonlyMap<string, Node>): WireGeometry => {
  const sourceNode = nodesById.get(edge.source);
  const targetNode = nodesById.get(edge.target);
  const cached = geometryCache.get(edge);
  if (cached && cached.sourceNode === sourceNode && cached.targetNode === targetNode) return cached.geometry;

  const { start, end } = getWireEndpoints(edge, nodesById);
  const data = edge.data as EdgeDataType | undefined;
  const geometry = createWireGeometry(start, data?.edgePoints ?? [], end, Boolean(edge.selected));
  geometryCache.set(edge, { sourceNode, targetNode, geometry });
  return geometry;
};

export const indexNodes = (nodes: readonly Node[]) => new Map(nodes.map((node) => [node.id, node]));

// Geometry of all wires (React Flow edges with data).
export const computeWireGeometry = (nodes: readonly Node[], edges: readonly Edge[]) => {
  const nodesById = indexNodes(nodes);
  const result = new Map<string, WireGeometry>();
  edges.forEach((edge) => {
    if (edge.data) result.set(edge.id, getWireGeometry(edge, nodesById));
  });
  return result;
};

// A stored endpoint equal to the computed one and without other keys (routes carry grid indices `xm`/`ym`).
const isPlainPoint = (stored: XYPoint | undefined, point: XYPoint) => (
  stored !== undefined && stored.x === point.x && stored.y === point.y && Object.keys(stored).length === 2
);

// Edges with `startXY`/`endXY` set from the geometry: for the export (files stay readable for the
// earlier version) and for helpers that take the endpoints from the wire data.
export const withComputedWireEndpoints = <E extends Edge>(nodes: readonly Node[], edges: E[]): E[] => {
  const nodesById = indexNodes(nodes);
  let changed = false;
  const result = edges.map((edge) => {
    const data = edge.data as EdgeDataType | undefined;
    if (!data) return edge;
    const { start, end } = getWireGeometry(edge, nodesById);
    if (isPlainPoint(data.startXY, start) && isPlainPoint(data.endXY, end)) return edge;
    changed = true;
    return { ...edge, data: { ...data, startXY: { ...start }, endXY: { ...end } } };
  });
  return changed ? result : edges;
};

// Edges whose wires are not selected, without corner points on a straight line (the points the drawing
// leaves out). Returns the given array when nothing changes.
export const withoutCollinearCornerPoints = <E extends Edge>(nodes: readonly Node[], edges: E[]): E[] => {
  const nodesById = indexNodes(nodes);
  let changed = false;
  const result = edges.map((edge) => {
    const data = edge.data as EdgeDataType | undefined;
    if (!data || edge.selected || !data.edgePoints?.length) return edge;
    const { cornerPoints } = getWireGeometry(edge, nodesById);
    if (cornerPoints === data.edgePoints) return edge;
    changed = true;
    return { ...edge, data: { ...data, edgePoints: cornerPoints } };
  });
  return changed ? result : edges;
};
