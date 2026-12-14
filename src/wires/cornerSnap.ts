import type { XYPoint } from '../types.ts';

const SNAP_DISTANCE = 5;
const POINT_LINE_EPSILON = 0.001;

const snapPointToLine = (point: XYPoint, lineStart: XYPoint, lineEnd: XYPoint) => {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared <= POINT_LINE_EPSILON) return point;

  const t = ((point.x - lineStart.x) * dx + (point.y - lineStart.y) * dy) / lengthSquared;
  const closest = { x: lineStart.x + t * dx, y: lineStart.y + t * dy };
  return Math.hypot(point.x - closest.x, point.y - closest.y) <= SNAP_DISTANCE ? closest : point;
};

/**
 * Position of a dragged corner point between its two neighbours: it takes over their x or y when close, and
 * jumps onto the straight line between them.
 */
export const snapDraggedCorner = (position: XYPoint, previous: XYPoint, next: XYPoint): XYPoint => {
  let { x, y } = position;
  if (Math.abs(x - previous.x) < SNAP_DISTANCE) x = previous.x;
  if (Math.abs(x - next.x) < SNAP_DISTANCE) x = next.x;
  if (Math.abs(y - previous.y) < SNAP_DISTANCE) y = previous.y;
  if (Math.abs(y - next.y) < SNAP_DISTANCE) y = next.y;
  return snapPointToLine({ x, y }, previous, next);
};
