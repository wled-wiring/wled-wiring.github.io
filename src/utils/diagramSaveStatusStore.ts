import { create } from 'zustand';

type DiagramSaveStatusStore = {
  hasUnsavedChanges: boolean;
  savedFingerprint: string | null;
  markUnsaved: () => void;
  markSaved: (fingerprint?: string) => void;
  updateDirtyStatus: (currentFingerprint: string) => void;
};

export const useDiagramSaveStatusStore = create<DiagramSaveStatusStore>((set) => ({
  hasUnsavedChanges: false,
  savedFingerprint: null,
  markUnsaved: () => set({hasUnsavedChanges: true}),
  markSaved: (fingerprint) => set({
    hasUnsavedChanges: false,
    savedFingerprint: fingerprint ?? null,
  }),
  updateDirtyStatus: (currentFingerprint) => set((state) => ({
    hasUnsavedChanges: state.savedFingerprint !== null && state.savedFingerprint !== currentFingerprint,
  })),
}));
