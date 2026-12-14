import { create } from 'zustand';
import type { Edge, Node, OnEdgesChange, OnNodesChange } from '@xyflow/react';

// The nodes and wires of the diagram (WR7, review I-12): the only place they are kept. The canvas (App.tsx)
// renders them; React Flow gets them as props, so writes through the React Flow instance (setNodes,
// updateNodeData, deleteElements, …) arrive here as changes. Display state does not belong here (uiStore).
//
// Updates never modify an element: unchanged nodes and wires keep their objects, so they are not drawn
// again (WR6). The order of the arrays is the stacking order stored in files.

export type ElementsUpdate<T> = T[] | ((current: T[]) => T[]);

type DiagramStore = {
  nodes: Node[];
  edges: Edge[];
  setNodes: (update: ElementsUpdate<Node>) => void;
  setEdges: (update: ElementsUpdate<Edge>) => void;
  applyNodesChange: OnNodesChange;
  applyEdgesChange: OnEdgesChange;
};

const apply = <T>(update: ElementsUpdate<T>, current: T[]) => (
  typeof update === 'function' ? update(current) : update
);

export const useDiagramStore = create<DiagramStore>((set) => ({
  nodes: [],
  edges: [],
  setNodes: (update) => set((state) => ({ nodes: apply(update, state.nodes) })),
  setEdges: (update) => set((state) => ({ edges: apply(update, state.edges) })),
  applyNodesChange: (changes) => set((state) => ({ nodes: changes.applyTo(state.nodes) })),
  applyEdgesChange: (changes) => set((state) => ({ edges: changes.applyTo(state.edges) })),
}));
