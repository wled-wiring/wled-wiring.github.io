import type { Edge, Node } from '@xyflow/react';
import { describe, expect, it } from 'vitest';

import { insertCornerPoint, setCornerPoint } from '../../src/diagram/cornerPoints';
import {
  joinSectionsAfterWireDelete,
  setSectionLength,
  splitSectionsAtHandles,
} from '../../src/diagram/physLengths';
import { createBranchWire, splitWireAtPoint } from '../../src/diagram/wireSplit';
import type { ComponentDataType, EdgeDataType } from '../../src/types';

// WR7: diagram changes as functions that leave their inputs untouched (checked with deeply frozen inputs).

const deepFreeze = <T>(value: T): T => {
  if(value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
};

const stripData = (extra: Partial<ComponentDataType> = {}) => ({
  repeatedHandleArray: [
    {hid: 'in0', repeatIndex: 0},
    {hid: 'a2', repeatIndex: 2},
    {hid: 'b2', repeatIndex: 2},
    {hid: 'a4', repeatIndex: 4},
  ],
  physLengths: [{startIndex: 0, length: 5}],
  ...extra,
}) as unknown as ComponentDataType;

describe('splitSectionsAtHandles', () => {
  it('divides the section before a pin in the middle of the strip', () => {
    expect(splitSectionsAtHandles(deepFreeze(stripData()), ['a2'])).toEqual([
      {startIndex: 0, length: 2.5},
      {startIndex: 2, length: 2.5},
    ]);
  });

  it('applies both pins of one wire and each position once', () => {
    expect(splitSectionsAtHandles(deepFreeze(stripData()), ['a4', 'a2', 'b2'])).toEqual([
      {startIndex: 0, length: 1.25},
      {startIndex: 2, length: 1.25},
      {startIndex: 4, length: 2.5},
    ]);
  });

  it('rounds the first half to the length step', () => {
    const data = deepFreeze(stripData({physLengthStep: 1}));
    expect(splitSectionsAtHandles(data, ['a2'])).toEqual([
      {startIndex: 0, length: 3},
      {startIndex: 2, length: 2},
    ]);
  });

  it('keeps an unknown length unknown', () => {
    expect(splitSectionsAtHandles(deepFreeze(stripData({physLengths: undefined})), ['a2'])).toEqual([
      {startIndex: 0, length: undefined},
      {startIndex: 2, length: undefined},
    ]);
  });

  it('returns null if nothing changes', () => {
    expect(splitSectionsAtHandles(deepFreeze(stripData()), ['in0', 'unknown'])).toBeNull();
  });
});

describe('joinSectionsAfterWireDelete', () => {
  const nodes = () => [
    {id: 'strip', position: {x: 0, y: 0}, data: stripData({
      physLengths: [{startIndex: 0, length: 1}, {startIndex: 2, length: 1.5}, {startIndex: 4, length: 2}],
    })},
    {id: 'other', position: {x: 0, y: 0}, data: {}},
  ] as unknown as Node[];
  const edges = [
    {id: 'w1', source: 'psu', sourceHandle: 'p', target: 'strip', targetHandle: 'a2'},
    {id: 'w2', source: 'strip', sourceHandle: 'b2', target: 'other', targetHandle: 'x'},
    {id: 'w3', source: 'psu', sourceHandle: 'p', target: 'strip', targetHandle: 'a4'},
  ] as Edge[];

  it('joins only sections without any remaining wire', () => {
    const input = deepFreeze(nodes());
    const result = joinSectionsAfterWireDelete(input, deepFreeze([...edges]), [edges[0], edges[2]]);
    expect(result[0].data.physLengths).toEqual([{startIndex: 0, length: 1}, {startIndex: 2, length: 3.5}]);
    expect(result[1]).toBe(input[1]);
  });

  it('adds the length to the section before, one after the other', () => {
    const result = joinSectionsAfterWireDelete(deepFreeze(nodes()), edges, edges);
    expect(result[0].data.physLengths).toEqual([{startIndex: 0, length: 4.5}]);
  });

  it('returns the same nodes if nothing changes', () => {
    const input = deepFreeze(nodes());
    expect(joinSectionsAfterWireDelete(input, edges, [])).toBe(input);
  });
});

describe('setSectionLength', () => {
  it('replaces one length', () => {
    const sections = deepFreeze([{startIndex: 0, length: 1}, {startIndex: 2, length: 2}]);
    expect(setSectionLength(sections, 1, 7)).toEqual([{startIndex: 0, length: 1}, {startIndex: 2, length: 7}]);
    expect(setSectionLength(undefined, 0, 3)).toEqual([{startIndex: 0, length: 3}]);
  });
});

describe('dividing a wire at a solder joint', () => {
  const points = [{x: 10, y: 0}, {x: 10, y: 10}, {x: 20, y: 10}];
  const wire = () => ({
    id: 'w', source: 's', sourceHandle: 'a', target: 't', targetHandle: 'b', zIndex: 3,
    data: {startXY: {x: 0, y: 0}, endXY: {x: 20, y: 20}, edgePoints: points.map((p) => ({...p})), color: '#f00'},
  }) as unknown as Edge;
  const data = (edge: Edge) => edge.data as EdgeDataType;
  const joint = {nodeId: 'j', handleId: 'h'};

  it('shares the corner points between both parts (hit on a segment)', () => {
    const {first, continuation} = splitWireAtPoint(
      deepFreeze(wire()), {pType: 'edge', x: 10, y: 5, segmentNumber: 1}, joint, 'w2', 4);
    expect(first).toMatchObject({id: 'w', source: 's', target: 'j', targetHandle: 'h', zIndex: 3});
    expect(data(first).edgePoints).toEqual([points[0]]);
    expect(data(first).endXY).toEqual({x: 10, y: 5});
    expect(continuation).toMatchObject({id: 'w2', source: 'j', sourceHandle: 'h', target: 't', zIndex: 4});
    expect(data(continuation).edgePoints).toEqual([points[1], points[2]]);
    expect(data(continuation).startXY).toEqual({x: 10, y: 5});
    expect(data(continuation).color).toBe('#f00');
  });

  it('drops a hit corner point', () => {
    const {first, continuation} = splitWireAtPoint(
      deepFreeze(wire()), {pType: 'corner', x: 10, y: 10, segmentNumber: 1}, joint, 'w2', 4);
    expect(data(first).edgePoints).toEqual([points[0]]);
    expect(data(continuation).edgePoints).toEqual([points[2]]);
  });

  it('creates the new wire with the properties of the divided one', () => {
    const {first} = splitWireAtPoint(
      wire(), {pType: 'edge', x: 10, y: 5, segmentNumber: 1}, joint, 'w2', 4);
    const branch = createBranchWire(deepFreeze(first), {
      id: 'w3', zIndex: 5, from: {nodeId: 'n', handleId: 'c'},
      startXY: {x: 1, y: 1}, endXY: {x: 10, y: 5}, edgePoints: [{x: 1, y: 5}],
    });
    expect(branch).toMatchObject({id: 'w3', source: 'n', sourceHandle: 'c', target: 'j', targetHandle: 'h', zIndex: 5});
    expect(data(branch)).toMatchObject({edgePoints: [{x: 1, y: 5}], color: '#f00', startXY: {x: 1, y: 1}});
  });
});

describe('corner points', () => {
  const points = deepFreeze([{x: 1, y: 1}, {x: 2, y: 2}]);

  it('inserts and moves without touching the input', () => {
    expect(insertCornerPoint(points, 1, {x: 5, y: 5})).toEqual([{x: 1, y: 1}, {x: 5, y: 5}, {x: 2, y: 2}]);
    expect(setCornerPoint(points, 0, {x: 3, y: 3})).toEqual([{x: 3, y: 3}, {x: 2, y: 2}]);
    expect(insertCornerPoint(undefined, 0, {x: 3, y: 3})).toEqual([{x: 3, y: 3}]);
  });
});
