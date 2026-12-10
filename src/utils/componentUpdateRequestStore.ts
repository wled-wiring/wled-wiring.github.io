import type { Node } from '@xyflow/react';
import { create } from 'zustand';

// Lets the sidebar and single components hand component-update work to the diagram (App.tsx),
// which owns the update dialog, the wire highlight and its notification.
type ComponentUpdateRequestStore = {
  promptRequest: { seq: number; nodes: Node[] } | null;
  highlightRequest: { seq: number; edgeIds: string[] } | null;
  requestUpdatePrompt: (nodes: Node[]) => void;
  requestWireHighlight: (edgeIds: string[]) => void;
};

let requestSeq = 0;

export const useComponentUpdateRequestStore = create<ComponentUpdateRequestStore>((set) => ({
  promptRequest: null,
  highlightRequest: null,
  requestUpdatePrompt: (nodes) => set({ promptRequest: { seq: ++requestSeq, nodes } }),
  requestWireHighlight: (edgeIds) => set({ highlightRequest: { seq: ++requestSeq, edgeIds } }),
}));
