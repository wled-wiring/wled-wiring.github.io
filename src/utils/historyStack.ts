// Undo/redo history (WR7, review I-07). Snapshots are kept as given, so whoever takes them must hand over
// values that are never modified afterwards: the diagram passes its node and wire arrays (diagramStore), the
// component editor a copy.

export type HistoryStackParams<T> = {
  getSnapshot: () => T;
  restoreSnapshot: (snapshot: T) => void;
  isSameSnapshot: (a: T, b: T) => boolean;
  maxHistory: number;
};

// The diagram: its arrays are replaced on every change, so the same arrays mean the same state.
export const isSameDiagramSnapshot = (
  a: {nodes: unknown[]; edges: unknown[]},
  b: {nodes: unknown[]; edges: unknown[]},
) => a.nodes === b.nodes && a.edges === b.edges;

export const createHistoryStack = <T>() => {
  let past: T[] = [];
  let future: T[] = [];
  // The input edit the last step belongs to, see recordEdit.
  let edit: string | null = null;

  return {
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,

    /** A new step: the state before a change. */
    take({ getSnapshot, isSameSnapshot, maxHistory }: HistoryStackParams<T>) {
      edit = null;
      const snapshot = getSnapshot();
      const last = past[past.length - 1];
      if (last !== undefined && isSameSnapshot(last, snapshot)) return false;

      past = [...past, snapshot].slice(-maxHistory);
      future = [];
      return true;
    },

    /**
     * To be called before every change made in an input field: all changes of one edit make one step. The edit
     * ends with endEdit (focus, opening), with any other step and with undo/redo.
     */
    recordEdit(key: string, params: HistoryStackParams<T>) {
      if (edit === key) return false;
      const taken = this.take(params);
      edit = key;
      return taken;
    },

    endEdit() {
      edit = null;
    },

    undo({ getSnapshot, restoreSnapshot, maxHistory }: HistoryStackParams<T>) {
      edit = null;
      const previous = past[past.length - 1];
      if (previous === undefined) return false;

      const current = getSnapshot();
      past = past.slice(0, -1);
      future = [current, ...future].slice(0, maxHistory);
      restoreSnapshot(previous);
      return true;
    },

    redo({ getSnapshot, restoreSnapshot, maxHistory }: HistoryStackParams<T>) {
      edit = null;
      const next = future[0];
      if (next === undefined) return false;

      const current = getSnapshot();
      future = future.slice(1);
      past = [...past, current].slice(-maxHistory);
      restoreSnapshot(next);
      return true;
    },

    clear() {
      edit = null;
      past = [];
      future = [];
    },
  };
};
