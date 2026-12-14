import { NodeChangeset, type Edge, type Node } from '@xyflow/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useDiagramStore } from '../../src/diagram/diagramStore';

// WR7: the store is the only place of nodes and wires. Unchanged elements keep their objects (WR6) and their
// order (stacking order in the file).

const node = (id: string): Node => ({ id, position: { x: 0, y: 0 }, data: {} });
const edge = (id: string): Edge => ({ id, source: 'a', target: 'b' });

describe('diagram store', () => {
  const [a, b, c] = [node('a'), node('b'), node('c')];

  beforeEach(() => useDiagramStore.setState({ nodes: [a, b, c], edges: [] }));

  it('takes a new list or an update of the current one', () => {
    const e = edge('e');
    useDiagramStore.getState().setEdges([e]);
    useDiagramStore.getState().setEdges((edges) => edges.concat(edge('f')));
    expect(useDiagramStore.getState().edges.map((item) => item.id)).toEqual(['e', 'f']);
    expect(useDiagramStore.getState().edges[0]).toBe(e);
    expect(useDiagramStore.getState().nodes).toEqual([a, b, c]);
  });

  it('applies React Flow changes, keeping order and unchanged elements', () => {
    useDiagramStore.getState().applyNodesChange(new NodeChangeset([
      { id: 'b', type: 'position', position: { x: 5, y: 6 } },
    ]));
    const { nodes } = useDiagramStore.getState();
    expect(nodes.map((item) => item.id)).toEqual(['a', 'b', 'c']);
    expect(nodes[0]).toBe(a);
    expect(nodes[2]).toBe(c);
    expect(nodes[1]).not.toBe(b);
    expect(nodes[1].position).toEqual({ x: 5, y: 6 });
    expect(b.position).toEqual({ x: 0, y: 0 });
  });
});
