import type { Edge, Node } from '@xyflow/react';
import { describe, expect, it } from 'vitest';

import { DEFAULT_DIAGRAM_CHECK_SETTINGS } from '../../src/check/checkSettingsStore';
import { isSameDiagram, type SavedDiagram } from '../../src/diagram/savedDiagram';

// WR7: "changed since saving?" without serializing the diagram.

const node: Node = {
  id: 'n', type: 'general', position: { x: 1, y: 2 }, data: { name: 'PSU', physLengths: [1, 2] },
};
const wire: Edge = {
  id: 'w', type: 'editable-wire-type', source: 'n', sourceHandle: 'a', target: 'n', targetHandle: 'b',
  data: { color: '#000000', edgePoints: [{ x: 1, y: 1 }], startXY: { x: 0, y: 0 } },
};
const saved: SavedDiagram = { nodes: [node], edges: [wire], checkSettings: DEFAULT_DIAGRAM_CHECK_SETTINGS };

const withNode = (patch: Partial<Node>) => ({ ...saved, nodes: [{ ...node, ...patch }] });
const withWire = (patch: Partial<Edge>) => ({ ...saved, edges: [{ ...wire, ...patch }] });

describe('saved diagram', () => {
  it('ignores view state, derived wire ends and the order of the elements', () => {
    expect(isSameDiagram(saved, saved)).toBe(true);
    expect(isSameDiagram(saved, withNode({ selected: true, measured: { width: 5, height: 5 }, zIndex: 3 }))).toBe(true);
    expect(isSameDiagram(saved, withWire({ selected: true, zIndex: 9 }))).toBe(true);
    expect(isSameDiagram(saved, withWire({ data: { ...wire.data, startXY: { x: 7, y: 7 }, endXY: { x: 8, y: 8 } } })))
      .toBe(true);

    const other = { ...node, id: 'm' };
    expect(isSameDiagram({ ...saved, nodes: [node, other] }, { ...saved, nodes: [other, node] })).toBe(true);
  });

  it('takes a replaced object with equal values as unchanged', () => {
    expect(isSameDiagram(saved, withNode({ position: { x: 1, y: 2 } }))).toBe(true);
    expect(isSameDiagram(saved, withNode({ data: { name: 'PSU', physLengths: [1, 2], color: undefined } }))).toBe(true);
    expect(isSameDiagram(saved, withWire({ data: { color: '#000000', edgePoints: [{ x: 1, y: 1 }] } }))).toBe(true);
    expect(isSameDiagram(saved, { ...saved, checkSettings: structuredClone(saved.checkSettings) })).toBe(true);
  });

  it('takes -0 as 0, which is what the file holds', () => {
    const atZero = withNode({ position: { x: 0, y: 2 } });
    expect(isSameDiagram(atZero, withNode({ position: { x: -0, y: 2 } }))).toBe(true);
  });

  it('finds changes of components, wires and settings', () => {
    expect(isSameDiagram(saved, withNode({ position: { x: 1, y: 3 } }))).toBe(false);
    expect(isSameDiagram(saved, withNode({ data: { ...node.data, physLengths: [1, 3] } }))).toBe(false);
    expect(isSameDiagram(saved, withNode({ data: { ...node.data, rotation: 90 } }))).toBe(false);
    expect(isSameDiagram(saved, withNode({ data: { name: 'PSU' } }))).toBe(false);
    expect(isSameDiagram(saved, withWire({ targetHandle: 'c' }))).toBe(false);
    expect(isSameDiagram(saved, withWire({ data: { ...wire.data, edgePoints: [] } }))).toBe(false);
    expect(isSameDiagram(saved, { ...saved, nodes: [] })).toBe(false);
    expect(isSameDiagram(saved, { ...saved, edges: [{ ...wire, id: 'x' }] })).toBe(false);
    const checkSettings = structuredClone(saved.checkSettings);
    (checkSettings.wireAmpacity as Record<string, unknown>).changed = true;
    expect(isSameDiagram(saved, { ...saved, checkSettings })).toBe(false);
  });
});
