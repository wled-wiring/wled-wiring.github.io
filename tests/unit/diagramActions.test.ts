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
    actions.deleteElements({ nodeIds: [nodeId] });
    expect(nodeById(nodeId)).toBeUndefined();
    expect(state().edges.filter((item) => item.source === nodeId || item.target === nodeId)).toEqual([]);
    expect(state().edges.length).toBeGreaterThanOrEqual(others.length > 0 ? 1 : 0);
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
