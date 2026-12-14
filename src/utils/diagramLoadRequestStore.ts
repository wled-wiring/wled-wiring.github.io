import { create } from 'zustand';

import type { ImportedFlow } from './diagramModel';

// Lets the sidebar hand a loaded diagram to the diagram (App.tsx), which replaces nodes and edges in the
// diagram store and resets view, settings and history. React Flow 13 appends nodes and edges added through the instance (setNodes/setEdges) at the end,
// so loading through the instance would lose the order stored in the file (stacking order of components).
type DiagramLoadRequestStore = {
  request: { seq: number; flow: ImportedFlow } | null;
  requestDiagramLoad: (flow: ImportedFlow) => void;
};

let requestSeq = 0;

export const useDiagramLoadRequestStore = create<DiagramLoadRequestStore>((set) => ({
  request: null,
  requestDiagramLoad: (flow) => set({ request: { seq: ++requestSeq, flow } }),
}));
