import { create } from 'zustand';

import { useDiagramCheckSettingsStore } from '../check/checkSettingsStore';
import { isSameDiagram, type SavedDiagram } from '../diagram/savedDiagram';
import { useDiagramStore } from '../diagram/diagramStore';

/** The diagram as it is now, as references (see savedDiagram.ts). */
export const currentDiagram = (): SavedDiagram => {
  const { nodes, edges } = useDiagramStore.getState();
  return { nodes, edges, checkSettings: useDiagramCheckSettingsStore.getState().settings };
};

type DiagramSaveStatusStore = {
  hasUnsavedChanges: boolean;
  saved: SavedDiagram | null;
  markUnsaved: () => void;
  markSaved: (saved?: SavedDiagram) => void;
  updateDirtyStatus: (current: SavedDiagram) => void;
};

export const useDiagramSaveStatusStore = create<DiagramSaveStatusStore>((set) => ({
  hasUnsavedChanges: false,
  saved: null,
  markUnsaved: () => set({hasUnsavedChanges: true}),
  markSaved: (saved) => set({
    hasUnsavedChanges: false,
    saved: saved ?? null,
  }),
  updateDirtyStatus: (current) => set((state) => ({
    hasUnsavedChanges: state.saved !== null && !isSameDiagram(state.saved, current),
  })),
}));
