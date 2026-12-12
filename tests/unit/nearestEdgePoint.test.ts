import { describe, expect, it } from 'vitest';
import type { Edge } from '@xyflow/react';
import { getNearestEdgePoint } from '../../src/utils/utils_functions';

// TODO 93: the snap point on an existing wire is a whole pixel, so the route drawn while dragging and the
// solder joint use the same point and no corner point is left on a straight run.
const wire = (startXY: { x: number; y: number }, endXY: { x: number; y: number }): Edge => ({
  id: 'w1',
  source: 'a',
  target: 'b',
  type: 'editable-wire-type',
  data: { startXY, endXY, edgePoints: [], color: 'red' },
});

describe('getNearestEdgePoint', () => {
  it('rounds the snap point on a horizontal wire', () => {
    const point = getNearestEdgePoint(266.468, 421, [wire({ x: 100, y: 418 }, { x: 400, y: 418 })], 0, 0);
    expect(point.pType).toBe('edge');
    expect(point).toMatchObject({ x: 266, y: 418, edgeID: 'w1', segmentNumber: 0 });
  });

  it('rounds the snap point on a diagonal wire', () => {
    const point = getNearestEdgePoint(150.3, 149.1, [wire({ x: 100, y: 100 }, { x: 200, y: 200 })], 0, 0);
    expect(point).toMatchObject({ pType: 'edge', x: 150, y: 150 });
  });

  it('rounds a corner point with a fraction (pathfinder routes use .5 values)', () => {
    const edge = wire({ x: 100, y: 200 }, { x: 300.5, y: 400 });
    (edge.data as { edgePoints: Array<{ x: number; y: number }> }).edgePoints = [{ x: 300.5, y: 200 }];
    const point = getNearestEdgePoint(301, 201, [edge], 0, 0);
    expect(point).toMatchObject({ pType: 'corner', x: 301, y: 200, segmentNumber: 0 });
  });

  it('keeps the straight line to the dragged pin', () => {
    // The pin is 2 px left of the snap point on a horizontal wire: the point moves to the pin's x.
    const point = getNearestEdgePoint(252.4, 420, [wire({ x: 100, y: 418 }, { x: 400, y: 418 })], 250, 300);
    expect(point).toMatchObject({ x: 250, y: 418 });
  });
});
