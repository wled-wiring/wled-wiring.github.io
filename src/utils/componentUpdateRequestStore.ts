import { create } from 'zustand';

// Lets single components hand the wire highlight after a component update to the diagram (App.tsx),
// which owns the highlight and its notification. Loading a diagram from the sidebar goes through
// diagramLoadRequestStore.
type ComponentUpdateRequestStore = {
  highlightRequest: { seq: number; edgeIds: string[] } | null;
  requestWireHighlight: (edgeIds: string[]) => void;
};

let requestSeq = 0;

export const useComponentUpdateRequestStore = create<ComponentUpdateRequestStore>((set) => ({
  highlightRequest: null,
  requestWireHighlight: (edgeIds) => set({ highlightRequest: { seq: ++requestSeq, edgeIds } }),
}));
