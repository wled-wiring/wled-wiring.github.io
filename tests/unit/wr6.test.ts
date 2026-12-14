import fs from 'node:fs';
import path from 'node:path';
import type { Edge, Node } from '@xyflow/react';
import { describe, expect, it } from 'vitest';

import {
  computeWireGeometry,
  createWireGeometry,
  getWireGeometry,
  indexNodes,
  removeCollinearCornerPoints,
  withComputedWireEndpoints,
  withoutCollinearCornerPoints,
} from '../../src/wires/wireGeometry';
import { computeWireDrawings } from '../../src/wires/wireJumps';

// WR6: wire geometry layer (endpoints, corner points, jumps) computed once and never stored while rendering.

type Point = { x: number; y: number };

const wire = (id: string, start: Point, points: Point[], end: Point, extra: Partial<Edge> = {}): Edge => ({
  id,
  source: `${id}-from`,
  target: `${id}-to`,
  sourceHandle: 'a',
  targetHandle: 'b',
  type: 'editable-wire-type',
  data: { startXY: start, endXY: end, edgePoints: points, color: 'red', width: 2 },
  ...extra,
});

describe('corner points on a straight line', () => {
  it('removes points between collinear neighbours and keeps corners', () => {
    const points = [{ x: 5, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 5 }, { x: 10, y: 8 }];
    expect(removeCollinearCornerPoints({ x: 0, y: 0 }, points, { x: 10, y: 10 })).toEqual([{ x: 10, y: 0 }]);
  });

  it('returns the same array when nothing is removed', () => {
    const points = [{ x: 10, y: 0 }];
    expect(removeCollinearCornerPoints({ x: 0, y: 0 }, points, { x: 10, y: 10 })).toBe(points);
  });

  it('keeps all points of a selected wire (they are edited by index)', () => {
    const points = [{ x: 5, y: 0 }];
    const geometry = createWireGeometry({ x: 0, y: 0 }, points, { x: 10, y: 0 }, true);
    expect(geometry.cornerPoints).toBe(points);
    expect(geometry.segments).toHaveLength(2);
    expect(createWireGeometry({ x: 0, y: 0 }, points, { x: 10, y: 0 }, false).segments).toHaveLength(1);
  });

  it('cleans the data of unselected wires only, without touching the input', () => {
    const edges = [
      wire('a', { x: 0, y: 0 }, [{ x: 5, y: 0 }], { x: 10, y: 0 }),
      wire('b', { x: 0, y: 0 }, [{ x: 5, y: 0 }], { x: 10, y: 0 }, { selected: true }),
      wire('c', { x: 0, y: 0 }, [{ x: 10, y: 0 }], { x: 10, y: 10 }),
    ];
    const cleaned = withoutCollinearCornerPoints([], edges);
    expect(cleaned).not.toBe(edges);
    expect(cleaned[0].data?.edgePoints).toEqual([]);
    expect(edges[0].data?.edgePoints).toEqual([{ x: 5, y: 0 }]);
    expect(cleaned[1]).toBe(edges[1]);
    expect(cleaned[2]).toBe(edges[2]);
    expect(withoutCollinearCornerPoints([], cleaned)).toBe(cleaned);
  });
});

describe('geometry cache', () => {
  it('reuses the geometry while the edge and its nodes are the same objects', () => {
    const edge = wire('a', { x: 0, y: 0 }, [], { x: 10, y: 0 });
    const from: Node = { id: 'a-from', position: { x: 0, y: 0 }, data: {} };
    const nodes = [from];
    const first = getWireGeometry(edge, indexNodes(nodes));
    expect(getWireGeometry(edge, indexNodes([...nodes]))).toBe(first);
    expect(getWireGeometry(edge, indexNodes([{ ...from }]))).not.toBe(first);
    expect(getWireGeometry({ ...edge }, indexNodes(nodes))).not.toBe(first);
  });

  it('falls back to the stored endpoint for an unknown pin', () => {
    const geometry = computeWireGeometry([], [wire('a', { x: 1, y: 2 }, [], { x: 3, y: 4 })]).get('a');
    expect(geometry?.start).toEqual({ x: 1, y: 2 });
    expect(geometry?.end).toEqual({ x: 3, y: 4 });
  });

  it('writes the endpoints only where they differ', () => {
    const edges = [wire('a', { x: 1, y: 2 }, [], { x: 3, y: 4 })];
    expect(withComputedWireEndpoints([], edges)).toBe(edges);
  });
});

describe('wire jumps', () => {
  const horizontal = (extra: Partial<Edge> = {}) => wire('h', { x: 0, y: 50 }, [], { x: 100, y: 50 }, extra);
  const vertical = (extra: Partial<Edge> = {}) => wire('v', { x: 50, y: 0 }, [], { x: 50, y: 100 }, extra);

  const drawState = (edges: Edge[], previous?: ReturnType<typeof computeWireDrawings>) => (
    computeWireDrawings(edges, computeWireGeometry([], edges), previous)
  );
  const draw = (edges: Edge[]) => drawState(edges).drawings;

  it('draws the jump on the wire rendered above, once', () => {
    const drawings = draw([horizontal({ zIndex: 1 }), vertical({ zIndex: 2 })]);
    expect(drawings.get('v')?.segmentPaths[0]).toMatch(/ A /);
    expect(drawings.get('h')?.segmentPaths[0]).toBe('M0 50 L100 50');
    // same colour: a halo under the jump
    expect(drawings.get('v')?.haloPaths).toHaveLength(1);
  });

  it('uses the list order when the layers are equal', () => {
    const drawings = draw([vertical(), horizontal()]);
    expect(drawings.get('h')?.segmentPaths[0]).toMatch(/ A /);
    expect(drawings.get('v')?.segmentPaths[0]).toBe('M50 0 L50 100');
  });

  it('has no halo over a wire of another colour', () => {
    const blue = vertical({ zIndex: 2 });
    blue.data = { ...blue.data, color: 'blue' };
    expect(draw([horizontal({ zIndex: 1 }), blue]).get('v')?.haloPaths).toHaveLength(0);
  });

  it('keeps the drawing object of wires that did not change', () => {
    const far = wire('far', { x: 500, y: 500 }, [], { x: 600, y: 500 });
    const edges = [horizontal({ zIndex: 1 }), vertical({ zIndex: 2 }), far];
    const firstState = drawState(edges);
    const first = firstState.drawings;
    const moved = { ...edges[1], data: { ...edges[1].data, startXY: { x: 60, y: 0 }, endXY: { x: 60, y: 100 } } };
    const secondState = drawState([edges[0], moved, far], firstState);
    const second = secondState.drawings;
    expect(second.get('far')).toBe(first.get('far'));
    expect(second.get('h')).toBe(first.get('h'));
    expect(second.get('v')).not.toBe(first.get('v'));
    expect(second.get('v')?.segmentPaths[0]).toMatch(/ A /);
  });

  it('reuses the crossings of pairs whose wires did not change', () => {
    const third = wire('t', { x: 0, y: 70 }, [], { x: 100, y: 70 }, { zIndex: 0 });
    const edges = [horizontal({ zIndex: 1 }), vertical({ zIndex: 2 }), third];
    const firstState = drawState(edges);
    const geometries = computeWireGeometry([], edges);
    const again = computeWireDrawings(edges, geometries, firstState);
    expect([...again.pairs.values()].map((pair) => pair.crossings))
      .toEqual([...firstState.pairs.values()].map((pair) => pair.crossings));
    [...again.pairs.keys()].forEach((key) => expect(again.pairs.get(key)?.crossings).toBe(firstState.pairs.get(key)?.crossings));
    expect(again.drawings.get('v')).toBe(firstState.drawings.get('v'));
  });
});

describe('source guard', () => {
  const read = (file: string) => fs.readFileSync(path.resolve(file), 'utf8');

  it('the wire stores nothing while rendering and forces no redraw', () => {
    const wireSource = ['EditableWire', 'WirePath', 'WireEditor', 'WireToolbar']
      .map((name) => read(`src/wires/${name}.tsx`)).join('\n');
    expect(wireSource).not.toMatch(/Object\.assign\(edgeData/);
    expect(wireSource).not.toMatch(/edgePoints\.splice\(i\+1/);
    expect(wireSource).not.toMatch(/setEdges\(new_edges\)/);
    expect(read('src/App.tsx')).not.toMatch(/triggerState|SetTriggerState/);
  });

  // startXY/endXY in the data may be outdated (only the export and route results write them). Each file that
  // reads them takes the endpoints from withComputedWireEndpoints/getWireEndpoints or only writes them; a new
  // reader has to do the same and be added here.
  it('reads stored wire endpoints only in the known places', () => {
    const sourceFiles = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return sourceFiles(full);
      return /\.tsx?$/.test(entry.name) ? [full.split(path.sep).join('/')] : [];
    });
    const readers = sourceFiles('src').filter((file) => /\.(startXY|endXY)\b/.test(read(file))).sort();
    expect(readers).toEqual([
      'src/App.tsx', // writes the endpoints of new wires
      'src/diagram/diagramActions.ts', // passes the endpoints of a new wire on
      'src/diagram/wireSplit.ts', // writes the endpoints of the new wire to a solder joint
      'src/simulation/SimulationOverlay.tsx', // fallback after getRenderedWireEndpoint
      'src/utils/nodeMoveSnap.ts', // snapshot from createOrthogonalWireDragSnapshot (computed)
      'src/utils/orthogonalWireRouting.ts', // same snapshot
      'src/utils/pathfinder_functions.ts', // buildPath: callers pass computed endpoints
      'src/utils/rotateWireRouting.ts', // computed at rotateComponentWires/rerouteAll entry and by the callers
      'src/utils/solderJointSegmentMove.ts', // computed at applySolderJointSegmentMove entry
      'src/utils/utils_functions.ts', // getNearestEdgePoint: ConnectionLine passes computed endpoints
      'src/utils/wireMerge.ts', // computed at collapseMergeableSolderJoints entry
      'src/wires/ConnectionLine.tsx', // route results
      'src/wires/wireGeometry.ts', // the geometry itself (fallback for unknown pins)
    ]);
  });
});
