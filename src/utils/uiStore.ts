import { create } from 'zustand';

// Display state that is not part of the diagram (WR5, review I-11): marks of the diagram check, the
// simulation and the component update, the wire info box of the selected wire (and the other way round),
// the start pin of a connection made with the toolbar and the wire corner point being dragged.
// It never reaches the diagram data, so it is not saved, exported, shared or part of an undo step.
// Nodes and wires read only their own value with a selector (see the hooks below).

export type IdSet = ReadonlySet<string>;

export type ConnectionStart = { nodeId: string; handleId: string };

export type ActiveWirePoint = { edgeId: string; index: number };

// A solder joint between two wires was removed: the remaining wire keeps keptId, removedId is gone.
export type WireMerge = { keptId: string; removedId: string };

type MarkSets = {
  checkNodeIds: IdSet;
  checkEdgeIds: IdSet;
  simulationNodeIds: IdSet;
  simulationHandleIds: ReadonlyMap<string, IdSet>;
  simulationEdgeIds: IdSet;
  componentUpdateEdgeIds: IdSet;
  // Wire info boxes of the one selected wire.
  infoNodeIdsOfSelectedWire: IdSet;
  // Wire of the one selected wire info box.
  wireIdsOfSelectedInfoNode: IdSet;
};

type UiState = MarkSets & {
  connectionStart: ConnectionStart | null;
  activeWirePoint: ActiveWirePoint | null;
  setCheckMarks: (nodeIds: Iterable<string>, edgeIds: Iterable<string>) => void;
  setSimulationMarks: (
    nodeIds: Iterable<string>,
    handleIdsByNodeId: ReadonlyMap<string, Iterable<string>>,
    edgeIds: Iterable<string>,
  ) => void;
  setComponentUpdateEdgeIds: (edgeIds: Iterable<string>) => void;
  setSelectionMarks: (infoNodeIds: Iterable<string>, wireIds: Iterable<string>) => void;
  setConnectionStart: (start: ConnectionStart | null) => void;
  setActiveWirePoint: (point: ActiveWirePoint | null) => void;
  applyWireMerges: (merges: readonly WireMerge[]) => void;
  reset: () => void;
};

const EMPTY: IdSet = new Set<string>();
const EMPTY_HANDLES: ReadonlyMap<string, IdSet> = new Map<string, IdSet>();

const toSet = (ids: Iterable<string>): IdSet => {
  const set = new Set(ids);
  return set.size === 0 ? EMPTY : set;
};

const sameSet = (a: IdSet, b: IdSet) => a.size === b.size && [...a].every((id) => b.has(id));

// Keeps the old set object when the content is unchanged, so subscribers are not notified.
const nextSet = (current: IdSet, ids: Iterable<string>) => {
  const next = toSet(ids);
  return sameSet(current, next) ? current : next;
};

const initialMarks = (): MarkSets => ({
  checkNodeIds: EMPTY,
  checkEdgeIds: EMPTY,
  simulationNodeIds: EMPTY,
  simulationHandleIds: EMPTY_HANDLES,
  simulationEdgeIds: EMPTY,
  componentUpdateEdgeIds: EMPTY,
  infoNodeIdsOfSelectedWire: EMPTY,
  wireIdsOfSelectedInfoNode: EMPTY,
});

const mergeIds = (ids: IdSet, merges: readonly WireMerge[]) => {
  let next: Set<string> | null = null;
  for (const { keptId, removedId } of merges) {
    if (!ids.has(removedId) && !(next?.has(removedId))) continue;
    next ??= new Set(ids);
    next.delete(removedId);
    next.add(keptId);
  }
  return next ?? ids;
};

export const useUiStore = create<UiState>((set) => ({
  ...initialMarks(),
  connectionStart: null,
  activeWirePoint: null,
  setCheckMarks: (nodeIds, edgeIds) => set((state) => ({
    checkNodeIds: nextSet(state.checkNodeIds, nodeIds),
    checkEdgeIds: nextSet(state.checkEdgeIds, edgeIds),
  })),
  setSimulationMarks: (nodeIds, handleIdsByNodeId, edgeIds) => set((state) => {
    const handles = new Map<string, IdSet>();
    handleIdsByNodeId.forEach((handleIds, nodeId) => {
      const handleSet = toSet(handleIds);
      if (handleSet.size > 0) handles.set(nodeId, nextSet(state.simulationHandleIds.get(nodeId) ?? EMPTY, handleSet));
    });
    return {
      simulationNodeIds: nextSet(state.simulationNodeIds, nodeIds),
      simulationHandleIds: handles.size === 0 ? EMPTY_HANDLES : handles,
      simulationEdgeIds: nextSet(state.simulationEdgeIds, edgeIds),
    };
  }),
  setComponentUpdateEdgeIds: (edgeIds) => set((state) => ({
    componentUpdateEdgeIds: nextSet(state.componentUpdateEdgeIds, edgeIds),
  })),
  setSelectionMarks: (infoNodeIds, wireIds) => set((state) => ({
    infoNodeIdsOfSelectedWire: nextSet(state.infoNodeIdsOfSelectedWire, infoNodeIds),
    wireIdsOfSelectedInfoNode: nextSet(state.wireIdsOfSelectedInfoNode, wireIds),
  })),
  setConnectionStart: (connectionStart) => set({ connectionStart }),
  setActiveWirePoint: (activeWirePoint) => set({ activeWirePoint }),
  // Marks of a removed wire go to the wire it was merged into (as the data flags did before).
  applyWireMerges: (merges) => {
    if (merges.length === 0) return;
    set((state) => ({
      checkEdgeIds: mergeIds(state.checkEdgeIds, merges),
      simulationEdgeIds: mergeIds(state.simulationEdgeIds, merges),
      componentUpdateEdgeIds: mergeIds(state.componentUpdateEdgeIds, merges),
    }));
  },
  // A different diagram was loaded.
  reset: () => set({ ...initialMarks(), connectionStart: null, activeWirePoint: null }),
}));

// Selectors for single elements: a node or wire re-renders only when its own value changes.
export const useNodeMarks = (nodeId: string) => {
  const checkHighlighted = useUiStore((state) => state.checkNodeIds.has(nodeId));
  const simulationHighlighted = useUiStore((state) => state.simulationNodeIds.has(nodeId));
  const simulationHandleIds = useUiStore((state) => state.simulationHandleIds.get(nodeId) ?? EMPTY);
  const correspondingWireSelected = useUiStore((state) => state.infoNodeIdsOfSelectedWire.has(nodeId));
  return { checkHighlighted, simulationHighlighted, simulationHandleIds, correspondingWireSelected };
};

export const useWireMarks = (edgeId: string) => {
  const checkHighlighted = useUiStore((state) => state.checkEdgeIds.has(edgeId));
  const simulationHighlighted = useUiStore((state) => state.simulationEdgeIds.has(edgeId));
  const componentUpdateHighlighted = useUiStore((state) => state.componentUpdateEdgeIds.has(edgeId));
  const correspondingInfoNodeSelected = useUiStore((state) => state.wireIdsOfSelectedInfoNode.has(edgeId));
  return { checkHighlighted, simulationHighlighted, componentUpdateHighlighted, correspondingInfoNodeSelected };
};

// Index of the dragged corner point of this wire, or -1.
export const useActiveWirePointIndex = (edgeId: string) => useUiStore((state) => (
  state.activeWirePoint?.edgeId === edgeId ? state.activeWirePoint.index : -1
));
