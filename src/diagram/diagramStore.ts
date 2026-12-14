import { create } from 'zustand';
import type { Edge, Node, OnEdgesChange, OnNodesChange } from '@xyflow/react';

// The nodes and wires of the diagram (WR7, review I-12): the only place they are kept. The canvas (App.tsx)
// renders them; React Flow gets them as props and reports its own changes (dragging, selecting, measuring)
// here. Everything else writes through diagramActions. Display state does not belong here (uiStore).
//
// Updates never modify an element: unchanged nodes and wires keep their objects, so they are not drawn
// again (WR6). The order of the arrays is the stacking order stored in files.

type DiagramStore = {
  nodes: Node[];
  edges: Edge[];
  applyNodesChange: OnNodesChange;
  applyEdgesChange: OnEdgesChange;
};

export const useDiagramStore = create<DiagramStore>((set) => ({
  nodes: [],
  edges: [],
  applyNodesChange: (changes) => set((state) => ({ nodes: changes.applyTo(state.nodes) })),
  applyEdgesChange: (changes) => set((state) => ({ edges: changes.applyTo(state.edges) })),
}));
