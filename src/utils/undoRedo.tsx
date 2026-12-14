/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Edge, Node } from '@xyflow/react';

import { createHistoryStack } from './historyStack';

export type DiagramSnapshot = {
  nodes: Node[];
  edges: Edge[];
};

export type UndoRedoController = {
  canUndo: boolean;
  canRedo: boolean;
  takeSnapshot: (label?: string) => void;
  /** Before each change made in an input field; one step per edit (see historyStack). */
  recordEdit: (key: string) => void;
  /** When an input field gets the focus or a picker opens. */
  endEdit: () => void;
  undo: () => void;
  redo: () => void;
  clearHistory: () => void;
};

type UseUndoRedoControllerParams<T> = {
  getSnapshot: () => T;
  restoreSnapshot: (snapshot: T) => void;
  /** Whether nothing changed between two snapshots. Default: the same node and wire arrays. */
  isSameSnapshot?: (a: T, b: T) => boolean;
  maxHistory?: number;
};

const UndoRedoContext = createContext<UndoRedoController | undefined>(undefined);

const noopUndoRedoController: UndoRedoController = {
  canUndo: false,
  canRedo: false,
  takeSnapshot: () => undefined,
  recordEdit: () => undefined,
  endEdit: () => undefined,
  undo: () => undefined,
  redo: () => undefined,
  clearHistory: () => undefined,
};

const isSameDiagram = <T,>(a: T, b: T) => {
  const first = a as DiagramSnapshot;
  const second = b as DiagramSnapshot;
  return first.nodes === second.nodes && first.edges === second.edges;
};

const shouldIgnoreShortcut = (event: KeyboardEvent) => {
  const target = event.target as HTMLElement | null;
  if (!target) return false;

  if (target.closest('[data-editor-undo-scope="component"]')) return false;

  if (target.isContentEditable) return true;
  if (target.tagName === 'TEXTAREA') return true;
  if (target.tagName === 'SELECT') return true;
  if (target.tagName === 'INPUT') return true;

  return false;
};

export const useUndoRedoController = <T = DiagramSnapshot>({
  getSnapshot,
  restoreSnapshot,
  isSameSnapshot = isSameDiagram,
  maxHistory = 100,
}: UseUndoRedoControllerParams<T>): UndoRedoController => {
  const [history] = useState(() => createHistoryStack<T>());
  const [, setHistoryVersion] = useState(0);

  const refreshHistoryState = useCallback(() => {
    setHistoryVersion((version) => version + 1);
  }, []);

  const params = useMemo(
    () => ({ getSnapshot, restoreSnapshot, isSameSnapshot, maxHistory }),
    [getSnapshot, restoreSnapshot, isSameSnapshot, maxHistory],
  );

  // The label only names the step at the call site.
  const takeSnapshot = useCallback(() => {
    if (history.take(params)) refreshHistoryState();
  }, [history, params, refreshHistoryState]);

  const recordEdit = useCallback((key: string) => {
    if (history.recordEdit(key, params)) refreshHistoryState();
  }, [history, params, refreshHistoryState]);

  const endEdit = useCallback(() => history.endEdit(), [history]);

  const undo = useCallback(() => {
    if (history.undo(params)) refreshHistoryState();
  }, [history, params, refreshHistoryState]);

  const redo = useCallback(() => {
    if (history.redo(params)) refreshHistoryState();
  }, [history, params, refreshHistoryState]);

  const clearHistory = useCallback(() => {
    history.clear();
    refreshHistoryState();
  }, [history, refreshHistoryState]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const modifierPressed = event.ctrlKey || event.metaKey;
      if (!modifierPressed || shouldIgnoreShortcut(event)) return;

      const key = event.key.toLowerCase();
      if (key === 'z' && event.shiftKey) {
        event.preventDefault();
        redo();
        return;
      }

      if (key === 'z') {
        event.preventDefault();
        undo();
        return;
      }

      if (key === 'y') {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [redo, undo]);

  const canUndo = history.canUndo();
  const canRedo = history.canRedo();

  return useMemo(() => ({
    canUndo,
    canRedo,
    takeSnapshot,
    recordEdit,
    endEdit,
    undo,
    redo,
    clearHistory,
  }), [canRedo, canUndo, clearHistory, endEdit, recordEdit, redo, takeSnapshot, undo]);
};

export const UndoRedoProvider = ({
  children,
  value,
}: {
  children: ReactNode;
  value: UndoRedoController;
}) => (
  <UndoRedoContext.Provider value={value}>
    {children}
  </UndoRedoContext.Provider>
);

export const useUndoRedo = () => {
  const value = useContext(UndoRedoContext);
  return value || noopUndoRedoController;
};
