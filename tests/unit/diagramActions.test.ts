import fs from 'node:fs';
import type { Edge, Node } from '@xyflow/react';
import { beforeEach, describe, expect, it } from 'vitest';

import * as actions from '../../src/diagram/diagramActions';
import { useDiagramStore } from '../../src/diagram/diagramStore';
import { parseImportedFlowObject } from '../../src/utils/diagramModel';
import { useUiStore } from '../../src/utils/uiStore';

// WR7: the named actions of the diagram. The pure functions behind them have their own tests (wr7.test.ts);
// here: the action reads the current store, leaves the old elements untouched and keeps unchanged ones.

const example = () => parseImportedFlowObject(
  JSON.parse(fs.readFileSync('test_examples/example1.json', 'utf8')),
);

const freeze = <T>(value: T): T => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
  return value;
};

const state = () => useDiagramStore.getState();
const nodeById = (id: string) => state().nodes.find((node) => node.id === id) as Node;
const edgeById = (id: string) => state().edges.find((edge) => edge.id === id) as Edge;

describe('diagram actions', () => {
  beforeEach(() => {
    const flow = example();
    useUiStore.getState().reset();
    actions.replaceDiagram(freeze(flow.nodes), freeze(flow.edges));
  });

  it('adds and updates a component, the others keep their objects', () => {
    const [first, second] = state().nodes;
    actions.addComponent(freeze({ id: 'new', position: { x: 0, y: 0 }, data: {} }));
    actions.updateComponent('new', { rotation: 90 });
    expect(nodeById('new').data.rotation).toBe(90);
    expect(state().nodes[0]).toBe(first);
    expect(state().nodes[1]).toBe(second);
  });

  it('does nothing for an unknown id or an empty deletion', () => {
    const { nodes, edges } = state();
    actions.updateComponent('missing', { rotation: 90 });
    actions.updateWire('missing', { physLength: 2 });
    actions.deleteElements({ edgeIds: ['missing'] });
    expect(state().nodes).toBe(nodes);
    expect(state().edges).toBe(edges);
  });

  it('deletes the wires of a deleted component and only those', () => {
    const edge = state().edges[0];
    const nodeId = edge.source;
    const others = state().edges.filter((item) => item.source !== nodeId && item.target !== nodeId);
    expect(others.length).toBeGreaterThan(0);
    const solderJointIds = new Set(state().nodes.filter((node) => node.data.technicalID === 'SolderJoint').map((node) => node.id));
    // Wires away from any solder joint are not joined with others, so they must stay as they are.
    const untouched = others.filter((item) => !solderJointIds.has(item.source) && !solderJointIds.has(item.target));
    expect(untouched.length).toBeGreaterThan(0);
    actions.deleteElements({ nodeIds: [nodeId] });
    expect(nodeById(nodeId)).toBeUndefined();
    expect(state().edges.filter((item) => item.source === nodeId || item.target === nodeId)).toEqual([]);
    untouched.forEach((item) => expect(edgeById(item.id)).toBe(item));
  });

  it('sets a value of a wire and of its info box in one step', () => {
    const edge = state().edges[0];
    actions.addComponent(freeze({
      id: 'info', position: { x: 0, y: 0 }, data: { technicalID: 'WireInfoNode', wireInfoForNodeId: edge.id },
    }));
    actions.updateWireAndInfo(edge.id, { physLength: 7 }, { wireInfo_length: 7 });
    expect(edgeById(edge.id).data?.physLength).toBe(7);
    expect(nodeById('info').data.wireInfo_length).toBe(7);
    expect(edge.data?.physLength).not.toBe(7);
  });

  it('removes the selection of the given elements only', () => {
    const [first, second] = state().nodes;
    useDiagramStore.setState({ nodes: state().nodes.map((node, index) => (
      index < 2 ? freeze({ ...node, selected: true }) : node
    )) });
    actions.deselect(new Set([first.id]), new Set());
    expect(nodeById(first.id).selected).toBe(false);
    expect(nodeById(second.id).selected).toBe(true);
  });
});

// Small diagram: component a, a solder joint and two strips-like components b and c.
const PLACES: Record<string, { x: number; y: number }> = {
  a: { x: 0, y: 0 }, j: { x: 50, y: 0 }, b: { x: 100, y: 0 }, c: { x: 100, y: 80 }, strip: { x: 100, y: 0 },
};
const part = (id: string, technicalID: string, extra: object = {}): Node => ({
  id,
  // Wire ends follow from the component positions, so every component needs its own place.
  position: PLACES[id] ?? { x: 0, y: 0 },
  data: { technicalID, handles: [{ hid: 'p', borderColor: '#000000' }], ...extra },
});
const wire = (id: string, source: string, target: string, data: object = {}): Edge => ({
  id,
  type: 'editable-wire-type',
  source,
  sourceHandle: 'p',
  target,
  targetHandle: 'p',
  zIndex: 1,
  data: { color: '#ff0000', edgePoints: [], startXY: { x: 0, y: 0 }, endXY: { x: 100, y: 0 }, ...data },
});
const load = (nodes: Node[], edges: Edge[] = []) => actions.replaceDiagram(freeze(nodes), freeze(edges));
const ids = (elements: { id: string }[]) => elements.map((element) => element.id);

// A strip with pins at its start (p) and in the middle (m), 4 m in one section.
const strip = () => part('strip', 'Strip', {
  physLengths: [{ startIndex: 0, length: 4 }],
  repeatedHandleArray: [{ hid: 'm', repeatIndex: 2 }],
});

describe('diagram actions: connecting', () => {
  beforeEach(() => useUiStore.getState().reset());

  it('addWire appends the wire and splits a strip at a middle pin', () => {
    load([part('a', 'A'), strip()]);
    actions.addWire(freeze({ ...wire('w', 'a', 'strip'), targetHandle: 'm' }));
    expect(ids(state().edges)).toEqual(['w']);
    expect(nodeById('strip').data.physLengths).toEqual([
      { startIndex: 0, length: 2 }, { startIndex: 2, length: 2 },
    ]);
  });

  it('connectPins adds a wire on top, colors the solder joint pin and removes a joint with two equal wires', () => {
    const joint = part('j', 'SolderJoint', {
      handles: [{ hid: 'p', borderColor: '#000000', changeColorAutomatically: true }],
    });
    load([part('a', 'A'), joint, part('b', 'B')]);
    const data = { color: '#ff0000', edgePoints: [], startXY: { x: 0, y: 0 }, endXY: { x: 50, y: 0 } };
    actions.connectPins({ source: 'a', sourceHandle: 'p', target: 'j', targetHandle: 'p' }, 'w1', freeze(data) as never);
    expect((nodeById('j').data as { handles: { borderColor: string }[] }).handles[0].borderColor).toBe('#ff0000');
    actions.connectPins({ source: 'j', sourceHandle: 'p', target: 'b', targetHandle: 'p' }, 'w2', freeze({ ...data, startXY: { x: 50, y: 0 }, endXY: { x: 100, y: 0 } }) as never);
    expect(nodeById('j')).toBeUndefined();
    expect(state().edges).toHaveLength(1);
    expect([state().edges[0].source, state().edges[0].target].sort()).toEqual(['a', 'b']);
  });

  it('connectPinToWire divides the wire at a new solder joint', () => {
    load([part('a', 'A'), part('b', 'B'), part('c', 'C')], [wire('w', 'a', 'b')]);
    const before = edgeById('w');
    actions.connectPinToWire({
      wireId: 'w',
      hit: { pType: 'edge', x: 50, y: 0, segmentNumber: 0 },
      joint: freeze(part('j', 'SolderJoint')),
      from: { nodeId: 'c', handleId: 'p' },
      branch: { startXY: { x: 50, y: 40 }, endXY: { x: 50, y: 0 }, edgePoints: [] },
      ids: { continuation: 'w-end', branch: 'w-branch' },
    });
    expect(state().edges.map((edge) => [edge.id, edge.source, edge.target])).toEqual([
      ['w', 'a', 'j'], ['w-end', 'j', 'b'], ['w-branch', 'c', 'j'],
    ]);
    expect(before.target).toBe('b');
  });
});

describe('diagram actions: deleting and wire values', () => {
  beforeEach(() => useUiStore.getState().reset());

  it('deleteElements joins the strip sections that lost their wire', () => {
    load(
      [part('a', 'A'), { ...strip(), data: { ...strip().data, physLengths: [
        { startIndex: 0, length: 2 }, { startIndex: 2, length: 2 },
      ] } }],
      [{ ...wire('w', 'a', 'strip'), targetHandle: 'm' }],
    );
    actions.deleteElements({ edgeIds: ['w'] });
    expect(state().edges).toEqual([]);
    expect(nodeById('strip').data.physLengths).toEqual([{ startIndex: 0, length: 4 }]);
  });

  it('updateWiresAndJoin colors a net with its joint and joins the then equal wires', () => {
    load(
      [part('a', 'A'), part('j', 'SolderJoint'), part('b', 'B'), part('c', 'C')],
      [
        wire('w1', 'a', 'j', { endXY: { x: 50, y: 0 } }),
        wire('w2', 'j', 'b', { startXY: { x: 50, y: 0 } }),
        wire('w3', 'c', 'b', { startXY: { x: 100, y: 80 } }),
      ],
    );
    const untouched = edgeById('w3');
    const nodesBefore = state().nodes;
    const edges = actions.updateWiresAndJoin(new Set(['w1', 'w2']), { color: '#0000ff' }, undefined, { colorJoints: true });
    expect(edges).toBe(state().edges);
    expect(nodeById('j')).toBeUndefined();
    expect(edges).toHaveLength(2);
    expect(edgeById('w3')).toBe(untouched);
    expect(state().nodes).not.toBe(nodesBefore);
  });

  it('keeps the node list when a wire value touches no component', () => {
    load([part('a', 'A'), part('b', 'B')], [wire('w', 'a', 'b')]);
    const { nodes } = state();
    actions.updateWireAndInfo('w', { physLength: 3 }, { wireInfo_length: 3 });
    actions.updateWiresAndJoin(new Set(['w']), { physLength: 4 });
    expect(edgeById('w').data?.physLength).toBe(4);
    expect(state().nodes).toBe(nodes);
  });
});

describe('diagram actions: components and whole diagram', () => {
  beforeEach(() => {
    useUiStore.getState().reset();
    load([part('a', 'A', { rotation: 0 }), part('b', 'B')], [wire('w', 'a', 'b')]);
  });

  it('updateComponentAndDisconnect deletes the wires of removed pins and moves the component', () => {
    actions.updateComponentAndDisconnect('b', { nodeLength: 1 }, new Set(['p']), { x: 5, y: 0 });
    expect(state().edges).toEqual([]);
    expect(nodeById('b').data.nodeLength).toBe(1);
    expect(nodeById('b').position).toEqual({ x: 105, y: 0 });
  });

  it('resizeComponent sets data and size', () => {
    actions.resizeComponent('a', { rotation: 90 }, { width: 30, height: 40 });
    expect(nodeById('a')).toMatchObject({ width: 30, height: 40, measured: { width: 30, height: 40 } });
    expect(nodeById('a').data.rotation).toBe(90);
  });

  it('rotateComponent turns the component and keeps its wire', () => {
    const other = nodeById('b');
    actions.rotateComponent('a', 90, false);
    expect(nodeById('a').data.rotation).toBe(90);
    expect(nodeById('b')).toBe(other);
    expect(ids(state().edges)).toEqual(['w']);
  });

  it('replaceComponentData and replaceComponents take the given objects', () => {
    const data = freeze(part('x', 'X').data);
    actions.replaceComponentData('a', data as never);
    expect(nodeById('a').data).toBe(data);
    const nodes = [nodeById('b')];
    actions.replaceComponents(nodes);
    expect(state().nodes).toBe(nodes);
  });

  it('applyDrag replaces only what it is given', () => {
    const { nodes, edges } = state();
    actions.applyDrag(undefined);
    expect(state().edges).toBe(edges);
    const moved = [{ ...nodes[0], position: { x: 9, y: 9 } }, nodes[1]];
    actions.applyDrag(moved);
    expect(state().nodes).toBe(moved);
    expect(state().edges).toBe(edges);
  });

  it('rerouteAllWires keeps components and wire ids', () => {
    const { nodes } = state();
    actions.rerouteAllWires();
    expect(state().nodes).toBe(nodes);
    expect(ids(state().edges)).toEqual(['w']);
  });

  it('removeCollinearCornerPoints cleans wires that are not selected', () => {
    load([part('a', 'A'), part('b', 'B')], [wire('w', 'a', 'b', { edgePoints: [{ x: 40, y: 0 }] })]);
    actions.removeCollinearCornerPoints();
    expect(edgeById('w').data?.edgePoints).toEqual([]);
    const { edges } = state();
    actions.removeCollinearCornerPoints();
    expect(state().edges).toBe(edges);
  });
});
